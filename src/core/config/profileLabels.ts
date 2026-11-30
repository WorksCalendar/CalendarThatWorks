/**
 * Per-profile label defaults ("Truck" / "Load" / "Depot" for trucking, …).
 *
 * Kept apart from profilePresets so the core label resolver can use them
 * without pulling in the full presets (roles, requirements, sample data),
 * which only the setup wizard needs.
 */
import type { ConfigLabels } from './calendarConfig'

/** Stable id under which a preset is registered. */
export type ProfileId =
  | 'trucking'
  | 'aviation'
  | 'air_medical'
  | 'equipment_rental'
  | 'scheduling'
  | 'custom'

/** The `custom` profile ships no labels; built-in fallbacks apply. */
export const PROFILE_LABELS: Readonly<Record<Exclude<ProfileId, 'custom'>, ConfigLabels>> = {
  trucking: {
    resource: 'Truck',
    event:    'Load',
    location: 'Depot',
  },
  aviation: {
    resource: 'Aircraft',
    event:    'Flight',
    location: 'Airport',
  },
  air_medical: {
    resource: 'Aircraft',
    event:    'Mission',
    location: 'Base',
  },
  equipment_rental: {
    resource: 'Equipment',
    event:    'Rental',
    location: 'Yard',
  },
  scheduling: {
    resource: 'Room',
    event:    'Booking',
    location: 'Building',
  },
}
