/**
 * works-calendar — the calendar component and the general-purpose helpers
 * around it. Domain features are opt-in entry points:
 *
 *   works-calendar/adapters   backend adapters (REST, Supabase, ICS, …) + sync
 *   works-calendar/workflow   approvals, workflow DSL, channels; requestsView
 *   works-calendar/resources  pools, requirements, holds, maintenance, billing;
 *                             assetsView, baseView
 *   works-calendar/dispatch   mission cards, travel-time modelling, geo rules;
 *                             dispatchView, plannerView
 *   works-calendar/setup      setup wizard + industry profile presets
 *   works-calendar/xlsx       Excel export (needs the optional exceljs peer)
 */

// Default theme CSS — auto-bundled by Vite into dist/style.css
import './styles/corporate.css';

// ── Versioned event schema, converters and engine helpers ───────────────────
export * from './api/v1/index';

// ── Calendar components ─────────────────────────────────────────────────────
// `Calendar` ships only the views you give it (default: the five below).
// `WorksCalendar` includes every built-in view, domain ones too.
export { Calendar }                       from './Calendar.tsx';
export { WorksCalendar }                  from './WorksCalendar.tsx';

// ── Views ───────────────────────────────────────────────────────────────────
export {
  monthView, weekView, dayView, agendaView, scheduleView, coreViews,
} from './views/defs/core';
export type { CalendarViewDefinition, ViewContext, WeekStartDay } from './views/viewDefinition';

// ── Localization ────────────────────────────────────────────────────────────
export { DEFAULT_MESSAGES } from './core/messages';
export type { CalendarMessages, CalendarMessagesInput } from './core/messages';

// ── Headless: calendar state and data without UI ────────────────────────────
export { useHeadlessCalendar, headlessRange } from './headless/useHeadlessCalendar';
export type { HeadlessCalendar, HeadlessView, UseHeadlessCalendarOptions } from './headless/useHeadlessCalendar';
export type {
  CalendarEventContentOptions,
  CalendarLayoutPreset,
  CalendarLayoutSlots,
  CalendarToolbarSlots,
} from './WorksCalendar.types';
export { default as ScheduleView }        from './views/ScheduleView';

// ── Events ──────────────────────────────────────────────────────────────────
export type {
  WorksCalendarEvent,
  NormalizedEvent,
  EventStatus,
  EventLifecycleState,
  EventVisualPriority,
  ReminderDef,
} from './types/events';
export { isVisualPriority, isLifecycleState, EVENT_LIFECYCLE_STATES } from './types/events';
export { normalizeEvent, normalizeEvents } from 'works-calendar-engine';
export { default as EventStatusBadge } from './ui/EventStatusBadge';
export type { EventStatusBadgeProps } from './ui/EventStatusBadge';

// ── Config ──────────────────────────────────────────────────────────────────
export type {
  ConfigPanelProps,
  ConfigPanelTabId,
  SaveViewHandler,
  SaveViewOptions,
  SavedViewDraft,
  SavedViewUpdateHandler,
  SourceDraft,
  ScheduleTemplateDraft,
  CalendarViewEvent,
  UpdateConfig,
  WorksCalendarConfig,
} from './types/ui';
export { loadConfig, saveConfig, DEFAULT_CONFIG, FIELD_TYPES } from './core/configSchema';
export { useOwnerConfig }                 from './hooks/useOwnerConfig';
export { parseConfig } from './core/config/parseConfig';
export type { ParseConfigResult } from './core/config/parseConfig';
export { serializeConfig } from './core/config/serializeConfig';
export type {
  CalendarConfig, ConfigLabels, ConfigResourceType, ConfigRole,
  ConfigResource, ConfigRequirement, ConfigRequirementSlot,
  ConfigRequirementSeverity,
  ConfigSeedEvent, ConfigSettings, ChromeSettings,
} from './core/config/calendarConfig';
export { validateConfig } from './core/config/validateConfig';
export type {
  ValidateConfigResult, ConfigIssue, ConfigIssueSeverity,
} from './core/config/validateConfig';
export { resolveLabels } from './core/config/resolveLabels';
export type { ResolvedLabels } from './core/config/resolveLabels';

// ── Embedder slot helpers ───────────────────────────────────────────────────
// Paired with the WorksCalendar `leftRailExtras` / `rightPanelExtras` props,
// so appended widgets match the stock chrome.
export { RightPanel, RightPanelSection } from './ui/RightPanel';
export type { RightPanelSectionProps }   from './ui/RightPanel';
export type { LeftRailAction }           from './ui/LeftRail';
export {
  default as CalendarExternalForm,
  SUPPORTED_EXTERNAL_FORM_FIELD_TYPES,
} from './ui/CalendarExternalForm';
export { default as FocusChips, DEFAULT_FOCUS_CHIPS } from './ui/FocusChips';
export type { FocusChipDef, FocusChipsProps } from './ui/FocusChips';
export { default as CalendarErrorBoundary } from './ui/CalendarErrorBoundary';
export { default as CalendarLegend } from './ui/CalendarLegend';
export type { CalendarLegendProps, LegendSource } from './ui/CalendarLegend';
export { default as OfflineIndicator } from './ui/OfflineIndicator';

// ── Filtering, saved views, grouping ────────────────────────────────────────
export { applyFilters, getCategories, getResources } from './filters/filterEngine';
export {
  DEFAULT_FILTER_SCHEMA,
  statusField, priorityField, ownerField, tagsField, metaSelectField,
} from './filters/filterSchema';
export { createInitialFilters, buildActiveFilterPills, isEmptyFilterValue } from './filters/filterState';
export { useSavedViews, serializeFilters, deserializeFilters } from './hooks/useSavedViews';
export { groupRows }                      from './grouping/groupRows';
export { buildFieldAccessor }             from './grouping/buildFieldAccessor';
export { useGrouping }                    from './hooks/useGroupingRows.ts';

// ── Themes ──────────────────────────────────────────────────────────────────
export {
  THEMES,
  THEMES_BY_ID,
  THEME_IDS,
  THEME_FAMILIES,
  THEME_META,
  DEFAULT_THEME,
  buildThemeId,
  normalizeTheme,
  resolveCssTheme,
} from './styles/themes';
export type { ThemeId, ThemeFamily, ThemeMode, ThemeMeta, ThemePreview } from './styles/themes';

// ── Data in / out ───────────────────────────────────────────────────────────
// CSV export is dependency-free; .xlsx is the `works-calendar/xlsx` entry.
export { exportToCsv }                    from './export/csvExport';
export { parseICS, fetchAndParseICS }     from './core/icalParser';
export { useFeedEvents }                  from './hooks/useFeedEvents';
export { useRealtimeEvents }              from './hooks/useRealtimeEvents';
export { createLocalStorageDataAdapter } from './external/localStorageDataAdapter';
export { createManualLocationProvider }   from './providers/ManualLocationProvider.ts';
export type { LocationData, LocationProvider } from './types/assets';

// ── Layout, interaction, validation ─────────────────────────────────────────
export { layoutOverlaps, layoutSpans, displayEndDay } from './core/layout';
export { useDrag }                        from './hooks/useDrag';
export { validateChange }                 from './core/validator';
export { useNetworkStatus } from './hooks/useNetworkStatus';
export { useReminders } from './hooks/useReminders';

// ── Conflict rules ──────────────────────────────────────────────────────────
export { evaluateConflicts, CONFLICT_RULE_TYPES } from 'works-calendar-engine';
export type {
  ConflictRule,
  ConflictEvent,
  ConflictEvaluationResult,
  EvaluateConflictsInput,
  ResourceOverlapRule,
  CategoryMutexRule,
  MinRestRule,
  CapacityOverflowRule,
  OutsideBusinessHoursRule,
  PolicyViolationRule,
  HoldConflictRule,
  AvailabilityViolationRule,
} from 'works-calendar-engine';
