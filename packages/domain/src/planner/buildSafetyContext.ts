import type { SafetyContext } from '../safety/safety.types.ts';
import { needsConservativeMode, type TrainingProfile } from '../schemas/profile.schema.ts';

export interface PlanOptions {
  includePremium: boolean;
  /** Increments each block so exercise choices rotate and stay fresh. */
  variant?: number;
  /** Exercises the user flagged as painful. */
  excludedIds?: readonly string[];
}

export function buildSafetyContext(profile: TrainingProfile, options: PlanOptions): SafetyContext {
  return {
    conditions: profile.conditions,
    conservative: needsConservativeMode(profile.screening),
    experience: profile.experience,
    equipment: profile.equipment,
    includePremium: options.includePremium,
    excludedIds: options.excludedIds ?? [],
  };
}
