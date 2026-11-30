/**
 * works-calendar/dispatch — mission cards, travel-time modelling and
 * geographic conflict rules for dispatch-style operations.
 *
 *   import { estimateTravelMinutes, MissionHoverCard } from 'works-calendar/dispatch';
 */

export { default as MissionHoverCard, allRequirementsMet, meetsAircraftReqs } from '../ui/MissionHoverCard';
export type {
  MissionHoverCardProps,
  MissionRequest,
  MissionCrewMember,
  MissionAircraft,
  MissionLeg,
  MissionComplianceItem,
  MissionSlotKind,
} from '../ui/MissionHoverCard';

// ── Travel-mode "time to arrive" — car / walking / aircraft profiles ────────
export {
  estimateTravelMinutes,
  effectiveSpeedKph,
  resolveTravelProfile,
  CAR_PROFILE,
  WALKING_PROFILE,
  LIGHT_PISTON,
  TURBOPROP,
  BUSINESS_JET,
  AIRLINER,
  AIRCRAFT_PROFILES,
  DEFAULT_AIRCRAFT_PROFILE,
  TRAVEL_PROFILE_BY_MODE,
  evaluateTravelFeasibility,
  travelFeasibilityRule,
} from '../core/travel';
export type {
  TravelMode,
  TravelProfile,
  SurfaceTravelProfile,
  AircraftPerformanceProfile,
  AircraftProfileId,
  TravelFeasibilityRule,
  TravelFeasibilityViolation,
} from '../core/travel';

// ── Geographic conflict rules ───────────────────────────────────────────────
export { evaluateGeoConflicts, geoConflictRules } from 'works-calendar-engine';
export type {
  GeoConflictRule, GeoTravelFeasibilityRule,
  GeoEventInput, GeoConflictViolation,
} from 'works-calendar-engine';

// ── Views ───────────────────────────────────────────────────────────────────
/** Dispatch board and resource planner views for `<Calendar views={[…]}>`. */
export { dispatchView } from '../views/defs/dispatch';
export { plannerView } from '../views/defs/planner';
