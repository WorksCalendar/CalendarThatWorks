/**
 * works-calendar/resources — resource pools, requirements, booking holds,
 * maintenance tracking and billing exports.
 *
 *   import { PoolBuilder, evaluateRequirements } from 'works-calendar/resources';
 */

// ── Booking holds ───────────────────────────────────────────────────────────
export { createHoldRegistry, findBlockingHold } from 'works-calendar-engine';
export type {
  Hold, HoldWindow, HoldRegistry,
  AcquireHoldInput, AcquireHoldResult, AcquireHoldError, AcquireHoldErrorCode,
  CreateHoldRegistryOptions,
} from 'works-calendar-engine';
export { useBookingHold } from '../hooks/useBookingHold';
export type { UseBookingHoldOptions, UseBookingHoldState } from '../hooks/useBookingHold';

// ── Resource pools ──────────────────────────────────────────────────────────
export { loadPools, loadPoolsDetailed, savePools, clearPools, poolStorageKey } from '../core/pools/poolStore';
export type { LoadPoolsResult } from '../core/pools/poolStore';
export { validatePools } from 'works-calendar-engine';
export type { PoolIntegrityIssue, PoolIntegrityReport } from 'works-calendar-engine';
export type { ResourcePool, PoolStrategy, PoolType } from 'works-calendar-engine';
export { evaluateQuery } from 'works-calendar-engine';
export type { QueryContext, QueryEvaluation, QueryExclusion } from 'works-calendar-engine';
export type { ResourceQuery, ResourceQueryValue, DistanceFrom, WithinDistance } from 'works-calendar-engine';
export { haversineKm, haversineMiles, isLatLon } from 'works-calendar-engine';
export type { LatLon } from 'works-calendar-engine';
export {
  attachLocations,
  createStaticLocationAdapter,
  createMetaPathLocationAdapter,
} from 'works-calendar-engine';
export type { ResourceLocation, ResourceLocationAdapter } from 'works-calendar-engine';

// ── Resource pool UI ────────────────────────────────────────────────────────
export { default as PoolCard }    from '../ui/pools/PoolCard';
export type { PoolCardProps }      from '../ui/pools/PoolCard';
export { default as PoolBuilder } from '../ui/pools/PoolBuilder';
export type { PoolBuilderProps, CapabilityOption, CapabilityRange } from '../ui/pools/PoolBuilder';
export { default as ClauseEditor } from '../ui/pools/ClauseEditor';
export type { ClauseEditorProps } from '../ui/pools/ClauseEditor';
export { default as AdvancedRulesEditor } from '../ui/pools/AdvancedRulesEditor';
export type { AdvancedRulesEditorProps } from '../ui/pools/AdvancedRulesEditor';
export { summarizePool, summarizeQuery } from '../ui/pools/poolSummary';
export type { PoolSummary } from '../ui/pools/poolSummary';
export { derivePathSuggestions } from '../ui/pools/pathSuggestions';
export { validateClausePaths } from '../ui/pools/validateClausePaths';
export type { ValidateClausePathsResult, ClausePathIssue } from '../ui/pools/validateClausePaths';

// ── Requirements ────────────────────────────────────────────────────────────
export { evaluateRequirements } from 'works-calendar-engine';
export type {
  EvaluateRequirementsInput, RequirementsEvaluation, RequirementShortfall,
} from 'works-calendar-engine';
export { gateEventRequirements } from 'works-calendar-engine';
export type { GateEventRequirementsInput } from 'works-calendar-engine';

// ── Maintenance ─────────────────────────────────────────────────────────────
export type {
  AssetHealth,
  AssetHealthStatus,
  MaintenanceMeta,
  MaintenanceRule,
  MaintenanceInterval,
  MaintenanceLifecycle,
  MeterReading,
  MeterType,
} from '../types/maintenance';
export {
  computeDueStatus,
  projectNextDue,
  completeMaintenance,
} from '../core/maintenance';
export type {
  DueStatus,
  DueResult,
  CurrentState,
  LastService,
  NextDueProjection,
} from '../core/maintenance';
export { MaintenanceBadge }       from '../ui/MaintenanceBadge';
export type { MaintenanceBadgeProps } from '../ui/MaintenanceBadge';
export { AssetMaintenanceBadges } from '../ui/AssetMaintenanceBadges';
export type { AssetMaintenanceBadgesProps } from '../ui/AssetMaintenanceBadges';
export { MaintenanceSection }     from '../ui/EventFormSections/MaintenanceSection';
export type { MaintenanceSectionProps } from '../ui/EventFormSections/MaintenanceSection';
export {
  toMaintenanceLog,
  maintenanceLogToCSV,
  downloadMaintenanceLogCSV,
} from '../export/maintenanceExport';
export type {
  MaintenanceLogEntry,
  MaintenanceLogOptions,
} from '../export/maintenanceExport';

// ── Billing ─────────────────────────────────────────────────────────────────
export type { BillableMeta, InvoiceLineItem, InvoiceStatus } from '../types/billing';
export {
  toInvoiceLineItems,
  invoiceLineItemsToCSV,
  downloadInvoicesCSV,
} from '../export/invoiceExport';
export type {
  InvoiceLineItemsOptions,
  InvoiceQuantitySource,
} from '../export/invoiceExport';

// ── Views ───────────────────────────────────────────────────────────────────
/** Asset timeline and per-location Gantt views for `<Calendar views={[…]}>`. */
export { assetsView } from '../views/defs/assets';
export { baseView } from '../views/defs/base';
