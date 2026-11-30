/**
 * useOwnerConfig — owner config state + role-derived edit access.
 *
 * The calendar is a presentation layer; authentication is the host app's job.
 * `isOwner` is derived from the `role` prop (and `devMode`) — there is no
 * client-side password check, which on a browser-only library would be
 * obfuscation, not security.
 *
 * NOTE on `devMode`: it forces `isOwner` to `true` regardless of `role`. It is
 * a local-development convenience only — host apps must never pass it `true` in
 * production, where access has to be gated by `role`.
 */
import { useState, useCallback, useEffect, useMemo, useRef, type Dispatch, type SetStateAction } from 'react';
import { loadStoredConfig, resolveConfig, saveConfig } from '../core/configSchema';
import type { CalendarRole, OwnerConfig } from '../WorksCalendar.types';

export type OwnerCfgHandle = {
  config: OwnerConfig;
  isOwner: boolean;
  configOpen: boolean;
  setConfigOpen: Dispatch<SetStateAction<boolean>>;
  configInitialTab: string | null;
  smartViewEditId: string | null;
  updateConfig: (updater: OwnerConfig | ((prev: OwnerConfig) => OwnerConfig)) => void;
  closeConfig: () => void;
  openGear: () => void;
  openConfigToTab: (tabId: string | null, opts?: { smartViewEditId?: string | null | undefined }) => void;
};

/**
 * Where the owner config lives:
 *   - controlled (`config` given): the host owns it. Edits are reported via
 *     `onConfigSave`; nothing is read from or written to localStorage.
 *   - uncontrolled: kept internally, seeded from localStorage (when
 *     `persistConfig`), else from `defaultConfig`, and saved back to
 *     localStorage on every edit unless `persistConfig` is false.
 */
export function useOwnerConfig({
  calendarId, role = 'admin', onConfigSave, devMode = false,
  config: controlledConfig, defaultConfig, persistConfig = true,
}: {
  calendarId: string;
  role?: CalendarRole | undefined;
  onConfigSave?: ((config: OwnerConfig) => void) | undefined;
  devMode?: boolean | undefined;
  config?: Partial<OwnerConfig> | undefined;
  defaultConfig?: Partial<OwnerConfig> | undefined;
  persistConfig?: boolean | undefined;
}): OwnerCfgHandle {
  const initialUncontrolled = (id: string): OwnerConfig =>
    ((persistConfig ? loadStoredConfig(id) : null) ?? resolveConfig((defaultConfig ?? {}) as Record<string, unknown>)) as OwnerConfig;
  const [internalConfig, setConfig] = useState<OwnerConfig>(() => initialUncontrolled(calendarId));
  const isControlled = controlledConfig !== undefined;
  const resolvedControlled = useMemo(
    () => (controlledConfig === undefined ? null : resolveConfig(controlledConfig as Record<string, unknown>) as OwnerConfig),
    [controlledConfig],
  );
  const config = resolvedControlled ?? internalConfig;
  // Controlled mode: several functional updates in one tick must chain, so
  // track the latest value we reported until the host passes a new config.
  const latestControlledRef = useRef<OwnerConfig | null>(null);
  useEffect(() => { latestControlledRef.current = null; }, [resolvedControlled]);
  const [configOpen,    setConfigOpen]    = useState(false);
  const [configInitialTab, setConfigInitialTab] = useState<string | null>(null);
  const [smartViewEditId, setSmartViewEditId] = useState<string | null>(null);
  // When non-null, holds the `calendarId` to persist + notify for once the
  // pending config change commits — captured at `updateConfig` time so a
  // `calendarId` switch racing the edit can't redirect the save to the wrong
  // namespace (or drop it).
  const pendingSaveRef = useRef<string | null>(null);

  // Reload from storage when the host points us at a different `calendarId`
  // (it's the persistence namespace key). The ref skips the redundant reload
  // on mount, since `useState` already seeded from `calendarId`. A pending save
  // is deliberately *not* cleared here: it belongs to the previous calendar and
  // the commit effect will still flush it to that calendar's namespace.
  const calendarIdRef = useRef(calendarId);
  useEffect(() => {
    if (calendarIdRef.current === calendarId) return;
    calendarIdRef.current = calendarId;
    if (!isControlled) setConfig(initialUncontrolled(calendarId));
  }, [calendarId]);

  // Host app decides who can edit config — no client-side password.
  const isOwner = role === 'admin' || devMode;

  const updateConfig = useCallback((updater: OwnerConfig | ((prev: OwnerConfig) => OwnerConfig)) => {
    if (resolvedControlled) {
      const prev = latestControlledRef.current ?? resolvedControlled;
      const next = typeof updater === 'function' ? updater(prev) : { ...prev, ...updater };
      latestControlledRef.current = next;
      onConfigSave?.(next);
      return;
    }
    // The state updater stays pure (it can be invoked more than once / for a
    // render that is later discarded). Capture the *current* `calendarId` so the
    // persist targets the calendar the edit was made against, even if the host
    // switches calendars before the commit effect runs.
    pendingSaveRef.current = calendarId;
    setConfig(prev => (typeof updater === 'function' ? updater(prev) : { ...prev, ...updater }));
  }, [calendarId, resolvedControlled, onConfigSave]);

  useEffect(() => {
    const targetId = pendingSaveRef.current;
    if (targetId === null) return;
    pendingSaveRef.current = null;
    if (persistConfig) saveConfig(targetId, internalConfig);
    onConfigSave?.(internalConfig);
  }, [internalConfig, onConfigSave, persistConfig]);

  const closeConfig = useCallback(() => {
    setConfigOpen(false);
  }, []);

  const openGear = useCallback(() => {
    if (isOwner) {
      setConfigOpen(true);
    }
  }, [isOwner]);

  // Deep-link helper: open ConfigPanel focused on a specific tab id. Used by
  // view toolbars (e.g. AssetsView's "Edit assets") so owners can jump
  // straight to the relevant registry without hunting through tabs.
  const openConfigToTab = useCallback((tabId: string | null, opts: { smartViewEditId?: string | null | undefined } = {}) => {
    setConfigInitialTab(tabId ?? null);
    setSmartViewEditId(opts.smartViewEditId ?? null);
    setConfigOpen(true);
  }, []);

  return {
    config,
    isOwner,
    configOpen, setConfigOpen,
    configInitialTab,
    smartViewEditId,
    updateConfig,
    closeConfig,
    openGear,
    openConfigToTab,
  };
}
