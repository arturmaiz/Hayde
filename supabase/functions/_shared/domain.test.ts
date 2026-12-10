// Guards the contract the Edge Functions rely on: the shared domain package
// resolves and type-checks under Deno with this folder's deno.json.
import { assert, assertEquals } from '@std/assert';

import {
  buildSafetyContext,
  EMPTY_SCREENING,
  EXERCISES,
  EXERCISES_BY_ID,
  filterAllowedExercises,
  generateFallbackPlan,
  type TrainingProfile,
  validatePlan,
} from '@hayde/domain';

const profile: TrainingProfile = {
  goal: 'muscle_gain',
  activities: ['strength', 'yoga'],
  daysPerWeek: 4,
  sessionMinutes: 45,
  equipment: ['dumbbells', 'bench', 'resistance_band'],
  experience: 'intermediate',
  conditions: [],
  screening: EMPTY_SCREENING,
};

Deno.test('domain package loads under Deno', () => {
  assert(EXERCISES.length > 0);
});

Deno.test('fallback plan passes validatePlan under Deno', () => {
  const options = { includePremium: false };
  const plan = generateFallbackPlan(profile, EXERCISES, options);
  const allowed = filterAllowedExercises(EXERCISES, buildSafetyContext(profile, options));
  const result = validatePlan(plan, {
    allowedIds: new Set(allowed.map((e) => e.id)),
    catalogById: EXERCISES_BY_ID,
    profile,
  });
  assertEquals(result.ok ? [] : result.errors, []);
  assertEquals(plan.sessions.length, profile.daysPerWeek);
});
