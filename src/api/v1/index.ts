/**
 * CalendarEngine — public API v1 barrel.
 *
 * The versioned event schema, converters and engine helpers. Re-exported
 * from the package root; adapters and sync are in `works-calendar/adapters`.
 *
 * @example
 *   import {
 *     CalendarEngine,
 *     eventV1ToEngine, engineToV1,
 *     SyncMetadata, CalendarEventV1,
 *     serializeEvent, deserializeEvent,
 *   } from 'works-calendar';
 */

// ── Schema types + helpers ────────────────────────────────────────────────────
export * from './types';

// ── Serialization helpers ─────────────────────────────────────────────────────
export * from './serialization';

// ── Data-shape converters (CalendarEventV1 ↔ EngineEvent) ────────────────────
export * from './converters';

// ── Schedule template scaffolding ────────────────────────────────────────────
export * from './templates';

// ── Engine class + initialiser ────────────────────────────────────────────────
export { CalendarEngine, createInitialState } from 'works-calendar-engine';

// ── Engine input normalizer ───────────────────────────────────────────────────
export {
  normalizeInputEvent,
  normalizeInputEvents,
  nextEngineId,
} from 'works-calendar-engine';

// ── Legacy adapter functions ──────────────────────────────────────────────────
export {
  fromLegacyEvent,
  fromLegacyEvents,
} from 'works-calendar-engine';

export {
  toLegacyEvent,
  toLegacyEvents,
  occurrenceToLegacy,
} from 'works-calendar-engine';

// ── Engine feature flags + config ─────────────────────────────────────────────
export {
  DEFAULT_FEATURE_FLAGS,
  DEFAULT_RUNTIME_CONFIG,
  mergeRuntimeConfig,
} from 'works-calendar-engine';
export type {
  EngineFeatureFlags,
  EngineRuntimeConfig,
} from 'works-calendar-engine';

// ── Validation + error contracts + guarded mutation/recurrence ──────────────
export type {
  ValidationMode,
  EventValidationCode,
  EventValidationIssue,
  EventValidationResult,
  ValidateEventOptions,
  CalendarErrorDomain,
  CalendarErrorSeverity,
  StructuredCalendarError,
  OnErrorMeta,
  OnError,
  SafeMutateOptions,
  SafeMutateResult,
  ExpandRecurrenceSafeOptions,
} from 'works-calendar-engine';

export {
  validateEvent,
  toStructuredError,
  safeMutate,
  expandRecurrenceSafe,
} from 'works-calendar-engine';

// ── Engine state types ────────────────────────────────────────────────────────
export type {
  CalendarView,
  FilterState,
  CalendarState,
  Operation,
  CalendarEngineInit,
  StateListener,
  Unsubscribe,
} from 'works-calendar-engine';

// Backend adapters and sync live in the `works-calendar/adapters` entry
// (src/entries/adapters.ts).
