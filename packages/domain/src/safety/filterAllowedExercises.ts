import type { Exercise } from '../catalog/types.ts';
import { assessExercise } from './contraindications.ts';
import type { SafetyContext } from './safety.types.ts';

/** The allowlist: every exercise the user can safely do with what they have. */
export function filterAllowedExercises(
  catalog: readonly Exercise[],
  ctx: SafetyContext,
): Exercise[] {
  return catalog.filter((exercise) => assessExercise(exercise, ctx).allowed);
}
