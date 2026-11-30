/**
 * works-calendar/setup — the setup wizard and industry profile presets
 * (aviation, air medical, trucking, equipment rental, room booking).
 *
 *   import { ConfigWizard, applyProfilePreset } from 'works-calendar/setup';
 */

export { default as ConfigWizard } from '../ui/wizard/ConfigWizard';
export type { ConfigWizardProps, ConfigWizardStepId } from '../ui/wizard/ConfigWizard';
export {
  PROFILE_PRESETS, listProfilePresets, applyProfilePreset,
  getProfileSampleData, applyProfileSampleData,
} from '../core/config/profilePresets';
export type { ProfileId, ProfilePreset } from '../core/config/profilePresets';

/** Seed asset-request categories used by the aviation/ops presets. */
export { DEFAULT_CATEGORIES } from '../types/assets';
