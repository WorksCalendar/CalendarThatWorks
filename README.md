# WorksCalendar

**Embeddable scheduling engine for teams, assets, and operations.** Drop it into a React app and get a working calendar, dispatch board, request queue, and approval pipeline — all driven by one config object.

**Website:** [workscalendar.com](https://workscalendar.com) · **Repository:** [github.com/workscalendar/calendarthatworks](https://github.com/workscalendar/calendarthatworks)

WorksCalendar provides the building blocks for advanced scheduling. Applications are expected to configure and extend these systems to fit their workflow.

## Core features (fully working)

- Multiple calendar modes: month, week, day, agenda, schedule, timeline
- Event lifecycle states (draft → pending → approved → scheduled → completed) surfaced everywhere
- Conflict engine with hard-block / soft-warning modes, live inline feedback in the editor, and conflict highlights on the calendar
- Request queue with approve / deny / finalize / revoke actions wired to a tamper-evident audit chain
- Dispatch readiness board with per-row "Why?" breakdown — driver / pilot / pool shortfalls explained in plain English
- Schema-driven filtering, saved views, themeable UI with packaged themes
- Backend-agnostic: feed events via `events` prop, `fetchEvents` callback, or the built-in Supabase connector
- **Written in strict TypeScript**; ships with generated `.d.ts` so consumer types stay in lockstep with the implementation

## Extensible systems (configurable)

- Approval workflow DSL — multi-tier approvals, SLA timers + escalation, parallel branches with quorum joins (`requireAll` / `requireAny` / `requireN`), and pluggable notification channels (Slack, email, webhook, or your own adapter)
- Resource pools with a query DSL (capability + distance filters), pool resolution strategies, and per-pool readiness evaluation
- Requirement templates — declare per-event-type role / pool needs and let `evaluateRequirements` gate the booking
- Custom resource types, roles, labels, and capability schemas

## Profiles

WorksCalendar ships starter profiles so the same engine fits multiple industries via configuration:

| Profile             | Resource label | Event label | Default roles                                                |
| ------------------- | -------------- | ----------- | ------------------------------------------------------------ |
| `air_medical`       | Aircraft       | Mission     | Pilot in Command, Flight Paramedic, Flight Nurse, Dispatcher |
| `aviation`          | Aircraft       | Flight      | Pilot in Command, Second in Command, Dispatcher              |
| `trucking`          | Truck          | Load        | Driver, Dispatcher                                           |
| `equipment_rental`  | Equipment      | Rental      | Yard Attendant, Delivery Driver, Dispatcher                  |
| `scheduling`        | Room           | Booking     | Organizer, Attendee                                          |
| `custom`            | Resource       | Event       | (none)                                                       |

Apply a profile via the setup wizard's "What are you scheduling?" step or programmatically:

```ts
import { applyProfilePreset } from 'works-calendar/setup';

const config = applyProfilePreset('air_medical');
// config.labels.resource === 'Aircraft'
// config.roles → [pilot-in-command, flight-paramedic, flight-nurse, …]
```

Switching profiles changes terminology and defaults without changing logic — the conflict engine, requirement evaluator, and approval reducer all read off the same config.

## New here? Start with the [Setup guide](./docs/Setup.md)

Plain-language walkthrough from `npm install` to a working, connected calendar — pick only the steps you need.

## Installation

```bash
npm install works-calendar
```

**Peer dependencies:** React 18 or 19 is required. Install separately if you don't have them:

```bash
npm install react react-dom
```

**Bundler requirement:** WorksCalendar is an ES module library. It works out of the box with Vite, webpack, Parcel, Rollup, and any other modern bundler. It does **not** work when loaded via a plain `<script>` tag alongside a separately-bundled React app — that creates two React instances and breaks hooks. If you need script-tag usage, load React itself from a CDN first and import this package via an ESM-capable `<script type="module">`.

## Quick start

> **CSS required.** The calendar renders unstyled without it. Import the base styles once, anywhere in your app.

```jsx
import { WorksCalendar } from 'works-calendar';
import 'works-calendar/styles';        // required — base styles
import 'works-calendar/styles/ocean';  // optional — theme

export function App() {
  const events = [
    {
      id: 'shift-1',
      title: 'Morning shift',
      start: new Date('2026-05-05T08:00:00'),
      end:   new Date('2026-05-05T16:00:00'),
      resource: 'emp-alice',   // links to an employee / resource id
      category: 'operations',
    },
  ];

  return (
    <WorksCalendar
      events={events}
      initialView="week"
      theme="ocean"
    />
  );
}
```

## Event shape

```ts
interface WorksCalendarEvent {
  id?:            string;
  title:          string;
  start:          Date | string;       // ISO string or Date object
  end?:           Date | string;
  allDay?:        boolean;
  resource?:      string;              // employee / asset / resource id
  category?:      string;
  color?:         string;              // CSS colour overrides colorRules
  status?:        'confirmed' | 'tentative' | 'cancelled';
  lifecycle?:     'draft' | 'pending' | 'approved' | 'scheduled' | 'completed';
  visualPriority?: 'muted' | 'high';
  rrule?:         string;              // RFC 5545 RRULE string
  exdates?:       Array<Date | string>;
  meta?:          Record<string, unknown>; // arbitrary host data
}
```

`resource` (not `resourceId`) is the field that links an event to an employee or asset. The value should match the `id` of a record in your `employees` prop array.

## Key props

| Prop | Type | Description |
|------|------|-------------|
| `events` | `WorksCalendarEvent[]` | Static event array |
| `fetchEvents` | `() => Promise<WorksCalendarEvent[]>` | Dynamic loader — called on mount and view change |
| `employees` | `EmployeeRecord[]` | Team members shown in scheduling views |
| `initialView` | `'month' \| 'week' \| 'day' \| 'agenda' \| 'schedule' \| 'map'` | Starting view |
| `theme` | `string` | Theme name (see Theming) |
| `role` | `'owner' \| 'scheduler' \| 'viewer'` | Permission level — `'owner'` unlocks settings & config |
| `devMode` | `boolean` | **Local development only.** When `true`, treats the user as an owner regardless of `role`, bypassing every role check. Never pass `true` in production. |
| `density` | `'comfortable' \| 'compact'` | Force the compact chrome (narrow toolbar, hidden right panel) regardless of container width. Default lets the calendar's own width drive the layout via container queries. |
| `calendarId` | `string` | Namespace key for localStorage persistence (default: `'default'`) |
| `onEventSave` | `(event) => void` | Called when a user saves an event in the editor |
| `onEventDelete` | `(id) => void` | Called when a user deletes an event |
| `onEventMove` | `(event, newStart, newEnd) => void` | Called after drag-to-move |
| `filterSchema` | `FilterField[]` | Custom filter fields shown in the filter bar |
| `colorRules` | `UnknownRecord[]` | Rules that map event fields to colours |
| `groupBy` | `string \| GroupByInput` | Group events into rows by field |

For the full prop list see the [Setup guide](./docs/Setup.md) or the TypeScript types in `dist/index.d.ts`.

### Supabase connector

Pass a Supabase client you create and events are loaded from `supabaseTable` and kept in sync via Realtime. The calendar only reads; persist edits yourself in `onEventSave` / `onEventDelete`.

```jsx
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(import.meta.env.VITE_SUPABASE_URL, import.meta.env.VITE_SUPABASE_KEY);

<WorksCalendar supabaseClient={supabase} supabaseTable="events" />
```

### Custom backend

Supply a `fetchEvents` function for any other source:

```jsx
<WorksCalendar
  fetchEvents={async () => {
    const res = await fetch('/api/events');
    return res.json();
  }}
  onEventSave={async (event) => {
    await fetch('/api/events', { method: 'POST', body: JSON.stringify(event) });
  }}
/>
```

## Examples

Run the local example suite:

```bash
npm install
npm run examples
```

Example catalogs:

- [Examples index](./examples/README.md)
- [Workflow mapping](./examples/WORKFLOWS.md)

## Documentation

- [Setup guide](./docs/Setup.md) — start here
- [Docs index](./docs/README.md)
- [Schedule workflow guide](./docs/ScheduleWorkflow.md)
- [Approval workflow DSL](./docs/Workflow.md)
- [Filtering system](./docs/Filtering.md)
- [Google Calendar setup](./docs/GoogleCalendarSetup.md)
- [Microsoft 365 setup](./docs/Microsoft365Setup.md)
- [Contributing](./docs/Contributing.md)

## Theming

Base styles — required:

```jsx
import 'works-calendar/styles';
```

Optional theme override:

```jsx
import 'works-calendar/styles/ocean';
```

Included packaged themes: `aviation`, `soft`, `minimal`, `corporate`, `forest`, `ocean`.

If you use a CSS bundler that doesn't handle package `exports`, import by file path:

```jsx
import 'works-calendar/dist/style.css';
import 'works-calendar/dist/themes/ocean.css';
```

## Customizing the chrome

The calendar's left icon rail and right panel are two slots embedders can
extend without forking. The stock chrome (saved-views, focus filters,
settings, region map, crew on shift) keeps stable positions; your
content lands after the built-ins.

```tsx
import {
  WorksCalendar,
  RightPanelSection,
  type LeftRailAction,
} from 'works-calendar';
import { Bell, Download } from 'lucide-react';

const railExtras: LeftRailAction[] = [
  {
    id: 'export',
    label: 'Export',
    hint: 'Download visible events as CSV',
    icon: <Download size={18} aria-hidden="true" />,
    onClick: () => exportCsv(),
  },
  {
    id: 'notifications',
    label: 'Notifications',
    icon: <Bell size={18} aria-hidden="true" />,
    onClick: () => openNotificationDrawer(),
  },
];

<WorksCalendar
  events={events}
  leftRailExtras={railExtras}
  rightPanelExtras={
    <>
      <RightPanelSection title="Open tickets">
        <MyTicketWidget />
      </RightPanelSection>
      <RightPanelSection title="Compliance">
        <MyComplianceWidget />
      </RightPanelSection>
    </>
  }
/>
```

`leftRailExtras` takes `LeftRailAction[]` (`id` / `label` / `icon` /
optional `hint` / optional `active` / `onClick`). Built-in ids
(`saved-views`, `focus`, `settings`) are reserved — extras using them
are filtered out so a typo can't shadow the chrome.

`rightPanelExtras` takes any `ReactNode`. Wrap each section in
`<RightPanelSection title="…">` so theme tokens + section dividers
match the stock content above.

## Entry points

The root import is the calendar plus general-purpose helpers. Domain
features are separate entries, so apps only ship what they import:

| Import from                | For                                                         |
| -------------------------- | ----------------------------------------------------------- |
| `works-calendar`           | `WorksCalendar`, events, filters, saved views, themes, ICS/CSV |
| `works-calendar/adapters`  | REST / Supabase / Firebase / PocketBase / WebSocket / ICS adapters, sync, `createNextHandler` |
| `works-calendar/workflow`  | Approvals, workflow DSL, notification channels, event bus   |
| `works-calendar/resources` | Resource pools, requirements, booking holds, maintenance, invoicing |
| `works-calendar/dispatch`  | Mission cards, travel-time modelling, geo conflict rules    |
| `works-calendar/setup`     | Setup wizard and industry profile presets                   |
| `works-calendar/xlsx`      | Excel export (install `exceljs`)                            |

### Choosing views

`WorksCalendar` includes every built-in view. `Calendar` is the same component
but offers only the views you give it (default: Month, Week, Day, Agenda,
Schedule), so apps don't ship the operations views unless they use them:

```jsx
import { Calendar, monthView, weekView } from 'works-calendar';
import { dispatchView } from 'works-calendar/dispatch';

// A view is { id, label, render(ctx) }. Define it outside your component.
const listView = {
  id: 'list',
  label: 'List',
  render: (ctx) => (
    <ul>{ctx.events.map((e) => <li key={e.id} onClick={() => ctx.onEventClick(e)}>{e.title}</li>)}</ul>
  ),
};

<Calendar events={events} views={[monthView, weekView, listView, dispatchView]} />;
```

`ctx` also carries `currentDate`, `setCurrentDate`, `onDateSelect`,
`weekStartDay` and profile `labels`; an optional `range(date)` on the view sets
the window passed to `fetchEvents`. See `CalendarViewDefinition` /
`ViewContext` in the type definitions.

### Headless

`useHeadlessCalendar` gives you the calendar's data and navigation without any
UI — for your own design system or grid. It uses the same engine as
`Calendar` (static + fetched events, recurrence expansion, filters):

```jsx
import { useHeadlessCalendar } from 'works-calendar';

function MyMonth({ events }) {
  const cal = useHeadlessCalendar({ events, initialView: 'month' });
  return (
    <>
      <button onClick={cal.prev}>‹</button>
      <button onClick={cal.next}>›</button>
      {cal.weeks.map((week) => (
        <div key={+week[0]} className="row">
          {week.map((day) => (
            <div key={+day}>{day.getDate()} {cal.eventsOn(day).map((e) => e.title).join(', ')}</div>
          ))}
        </div>
      ))}
    </>
  );
}
```

It also returns `occurrences`, `range`, `days`, `loading`/`error` (for
`fetchEvents`) and filter helpers (`toggleFilter`, `setSearch`,
`clearFilters`, `categories`, `resources`).

## Release & project status

- [Release readiness checklist](./docs/release-readiness.md)
- [Product roadmap](./docs/Roadmap.md)
- [Initial release notes draft](./docs/releases/v0.1.0.md)

## License

MIT. See [LICENSE](./LICENSE).

## Layout presets and slots

The default `classic` preset uses the header and side rails. Use
`layoutPreset="compact"` to put quick actions above the calendar and context
in a drawer at any width. Use `layoutPreset="operations"` to keep quick actions
and context available in Dispatch and Planner as well. The context panel
becomes a drawer when the embed is 900px wide or less. A narrow Month pane
shows an agenda for the selected day.

Use `layoutSlots.toolbar` to arrange the built-in controls. The visibility
options still apply, and `renderToolbar` takes precedence where it is used.
Set `placePrimaryActionsInToolbar` to move the quick-action rail into your
toolbar slot. Use `primaryActions` and `sidePanel` to wrap or replace those
regions. Existing `leftRailExtras` and `rightPanelExtras` are included in the
default content passed to the slot.

```tsx
<WorksCalendar
  layoutPreset="compact"
  layoutSlots={{
    toolbar: ({ dateNavigation, viewSwitcher, filters, actions }) => (
      <div style={{ display: 'grid', gap: 8, minWidth: 0 }}>
        {dateNavigation}
        {viewSwitcher}
        <div>{filters}{actions}</div>
      </div>
    ),
  }}
  renderEventContent={(event, { view }) =>
    view === 'schedule' && typeof event.meta?.route === 'string'
      ? <span>{event.title} · {event.meta.route}</span>
      : null
  }
/>
```

`renderEventContent` changes the title content in the built-in event
controls. Use non-interactive markup so the calendar can continue to handle
activation, focus, dragging, and status indicators. Return `null` for the
built-in title. A legacy `renderEvent` override still takes precedence on
surfaces where it supplies content.

With `npm run dev`, compare the same fleet data at
`/?layout=compact&width=600` and `/?layout=operations`.
