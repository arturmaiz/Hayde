import { HIIT_EXERCISES, RUNNING_EXERCISES } from './exercises/conditioning.ts';
import { MOBILITY_EXERCISES, PILATES_EXERCISES, YOGA_EXERCISES } from './exercises/mindbody.ts';
import { STRENGTH_EXERCISES } from './exercises/strength.ts';
import type { Exercise } from './types.ts';

export type { Exercise } from './types.ts';
export { defineExercise } from './types.ts';

/** The full exercise catalog — the single source of truth (seeded into the DB). */
export const EXERCISES: readonly Exercise[] = [
  ...STRENGTH_EXERCISES,
  ...HIIT_EXERCISES,
  ...RUNNING_EXERCISES,
  ...YOGA_EXERCISES,
  ...PILATES_EXERCISES,
  ...MOBILITY_EXERCISES,
];

export const EXERCISES_BY_ID: ReadonlyMap<string, Exercise> = new Map(
  EXERCISES.map((e) => [e.id, e]),
);

export function getExercise(id: string): Exercise | undefined {
  return EXERCISES_BY_ID.get(id);
}
