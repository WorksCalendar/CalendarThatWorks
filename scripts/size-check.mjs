#!/usr/bin/env node
/**
 * Measures what a consumer app actually ships when it imports from
 * works-calendar, by bundling small fixture apps against ./dist with Vite
 * (React stays external — it's the host's cost, not ours).
 *
 *   npm run build && node scripts/size-check.mjs           # report
 *   node scripts/size-check.mjs --check                    # fail on budget
 *   node scripts/size-check.mjs --why                      # list largest eager modules
 *
 * "eager" = JS loaded before first render (entry chunk + static imports).
 * "total" = all JS emitted, including lazily loaded chunks.
 * Sizes are gzip bytes.
 */
import { build } from 'vite';
import { readFileSync, mkdtempSync, writeFileSync, rmSync, readdirSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const pkg = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'));

// Budgets (gzip KB). Raise deliberately, in the same change that grows the
// bundle, so growth is always a visible decision.
const FIXTURES = {
  'WorksCalendar (all views)': {
    code: `import { WorksCalendar } from 'works-calendar'; console.log(WorksCalendar);`,
    budget: { eager: 110, total: 240 },
  },
  'Calendar (core views only)': {
    code: `import { Calendar } from 'works-calendar'; console.log(Calendar);`,
    budget: { eager: 110, total: 175 },
  },
  'headless hook (useHeadlessCalendar)': {
    code: `import { useHeadlessCalendar } from 'works-calendar'; console.log(useHeadlessCalendar);`,
    budget: { eager: 22, total: 22 },
  },
  'headless util (parseICS only)': {
    code: `import { parseICS } from 'works-calendar'; console.log(parseICS);`,
    budget: { eager: 5, total: 5 },
  },
  'workflow engine (advanceWorkflow)': {
    code: `import { advanceWorkflow } from 'works-calendar/workflow'; console.log(advanceWorkflow);`,
    budget: { eager: 8, total: 8 },
  },
  'one adapter (RestAdapter)': {
    code: `import { RestAdapter } from 'works-calendar/adapters'; console.log(RestAdapter);`,
    budget: { eager: 3, total: 3 },
  },
  'travel model (estimateTravelMinutes)': {
    code: `import { estimateTravelMinutes } from 'works-calendar/dispatch'; console.log(estimateTravelMinutes);`,
    budget: { eager: 3, total: 3 },
  },
};

/** Map `works-calendar[/sub]` to the dist file named in package.json#exports. */
function resolveSelf(id) {
  const sub = id === 'works-calendar' ? '.' : `.${id.slice('works-calendar'.length)}`;
  const entry = pkg.exports[sub];
  if (!entry) throw new Error(`works-calendar has no export "${sub}"`);
  const target = typeof entry === 'string' ? entry : entry.import ?? entry.default;
  return join(root, target);
}

async function measure(code) {
  const dir = mkdtempSync(join(tmpdir(), 'wc-size-'));
  writeFileSync(join(dir, 'entry.js'), code);
  try {
    const out = await build({
      root: dir,
      logLevel: 'silent',
      configFile: false,
      plugins: [{
        name: 'works-calendar-self',
        enforce: 'pre',
        resolveId(id) {
          if (id === 'works-calendar' || id.startsWith('works-calendar/')) return resolveSelf(id);
          return null;
        },
      }],
      build: {
        write: false,
        minify: true,
        modulePreload: false,
        rollupOptions: {
          input: join(dir, 'entry.js'),
          external: (id) => id === 'react' || id === 'react-dom' || id.startsWith('react/') || id.startsWith('react-dom/'),
        },
      },
    });
    const chunks = (Array.isArray(out) ? out : [out]).flatMap((o) => o.output).filter((o) => o.type === 'chunk');
    const byName = new Map(chunks.map((c) => [c.fileName, c]));
    const entry = chunks.find((c) => c.isEntry);
    const eager = new Set();
    const visit = (c) => { if (!c || eager.has(c.fileName)) return; eager.add(c.fileName); c.imports.forEach((i) => visit(byName.get(i))); };
    visit(entry);
    const gz = (c) => gzipSync(c.code).length;
    const modules = chunks
      .filter((c) => eager.has(c.fileName))
      .flatMap((c) => Object.entries(c.modules))
      .map(([id, m]) => [id.replace(`${root}/dist/`, ''), m.renderedLength]);
    const lazyChunks = chunks
      .filter((c) => !eager.has(c.fileName))
      .map((c) => [(c.facadeModuleId ?? c.fileName).replace(`${root}/dist/`, ''), gz(c)]);
    return {
      modules,
      lazyChunks,
      eager: chunks.filter((c) => eager.has(c.fileName)).reduce((n, c) => n + gz(c), 0),
      total: chunks.reduce((n, c) => n + gz(c), 0),
    };
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

if (!readdirSync(root).includes('dist')) {
  console.error('dist/ not found — run `npm run build` first.');
  process.exit(1);
}

const check = process.argv.includes('--check');
const kb = (n) => `${(n / 1024).toFixed(1)} KB`;
let failed = false;
for (const [name, { code, budget }] of Object.entries(FIXTURES)) {
  const size = await measure(code);
  const over = ['eager', 'total'].filter((k) => size[k] / 1024 > budget[k]);
  if (over.length) failed = true;
  if (process.argv.includes('--why')) {
    const top = size.modules.sort((a, b) => b[1] - a[1]).slice(0, 25);
    console.log(`\n${name} — largest eager modules (minified, pre-gzip):`);
    for (const [id, len] of top) console.log(`  ${(len / 1024).toFixed(1).padStart(7)} KB  ${id}`);
    if (size.lazyChunks.length) {
      console.log(`  lazy chunks (gzip), by the module they load:`);
      for (const [id, len] of size.lazyChunks.sort((a, b) => b[1] - a[1]).slice(0, 15)) {
        console.log(`  ${(len / 1024).toFixed(1).padStart(7)} KB  ${id}`);
      }
    }
  }
  console.log(
    `${name.padEnd(34)} eager ${kb(size.eager).padStart(9)} / ${budget.eager} KB   ` +
    `total ${kb(size.total).padStart(9)} / ${budget.total} KB${over.length ? '   OVER BUDGET' : ''}`,
  );
}
if (check && failed) {
  console.error('\nBundle size over budget. If the growth is intended, raise the budget in scripts/size-check.mjs.');
  process.exit(1);
}
