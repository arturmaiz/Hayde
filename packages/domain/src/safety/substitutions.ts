import type { Exercise } from '../catalog/types.ts';
import { assessExercise, describeBlockReason } from './contraindications.ts';
import type { SafetyContext } from './safety.types.ts';

export interface SubstituteResult {
  exercise: Exercise;
  reason: string;
}

function overlap(a: readonly string[], b: readonly string[]): number {
  return a.filter((x) => b.includes(x)).length;
}

/**
 * Finds the safest close alternative for `original`:
 *  1. Walk its regression chain (designed to be gentler on joints).
 *  2. Otherwise, the allowed exercise sharing a movement pattern with the best muscle overlap.
 */
export function findSafeSubstitute(
  original: Exercise,
  catalog: readonly Exercise[],
  ctx: SafetyContext,
): SubstituteResult | null {
  const assessment = assessExercise(original, ctx);
  const why = assessment.reasons[0] ? describeBlockReason(assessment.reasons[0]) : 'Safer option';
  const byId = new Map(catalog.map((e) => [e.id, e]));

  const seen = new Set<string>([original.id]);
  let cursor = original.regressionId ? byId.get(original.regressionId) : undefined;
  while (cursor && !seen.has(cursor.id)) {
    seen.add(cursor.id);
    if (assessExercise(cursor, ctx).allowed) return { exercise: cursor, reason: why };
    cursor = cursor.regressionId ? byId.get(cursor.regressionId) : undefined;
  }

  let best: { exercise: Exercise; score: number } | null = null;
  for (const candidate of catalog) {
    if (candidate.id === original.id) continue;
    const patternScore = overlap(candidate.patterns, original.patterns);
    if (patternScore === 0) continue;
    if (!assessExercise(candidate, ctx).allowed) continue;
    const score =
      patternScore * 10 +
      overlap(candidate.primaryMuscles, original.primaryMuscles) * 3 +
      overlap(candidate.secondaryMuscles, original.primaryMuscles) +
      (candidate.activity === original.activity ? 2 : 0) +
      (candidate.measure === original.measure ? 1 : 0);
    if (!best || score > best.score) best = { exercise: candidate, score };
  }
  return best ? { exercise: best.exercise, reason: why } : null;
}
