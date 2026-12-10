import type { SetLog } from '../schemas/logs.schema.ts';
import type { PlanItem } from '../schemas/plan.schema.ts';

export type ProgressionDecision = 'progress' | 'hold' | 'reduce' | 'replace';

export interface ProgressionResult {
  decision: ProgressionDecision;
  item: PlanItem;
  /** Suggested load change for weighted exercises (kg). */
  loadDeltaKg: number;
  reason: string;
}

/** Epley estimated 1-rep max. */
export function estimateOneRepMax(weightKg: number, reps: number): number {
  if (reps <= 0 || weightKg <= 0) return 0;
  if (reps === 1) return weightKg;
  return Math.round(weightKg * (1 + reps / 30) * 10) / 10;
}

/**
 * Double progression: hit all target reps at a manageable effort → add reps (or load when capped);
 * miss → hold; pain → replace. Time-based items progress by +10% duration.
 */
export function nextPrescription(
  item: PlanItem,
  performed: readonly SetLog[],
  repCap = 15,
): ProgressionResult {
  if (performed.some((s) => s.painFlag)) {
    return {
      decision: 'replace',
      item,
      loadDeltaKg: 0,
      reason: 'Pain reported — swapping to a safer variation',
    };
  }
  if (performed.length === 0) {
    return { decision: 'hold', item, loadDeltaKg: 0, reason: 'Not performed yet' };
  }
  const completedSets = performed.length >= item.sets;
  const avgRpe = performed.reduce((sum, s) => sum + (s.rpe ?? item.rpe), 0) / performed.length;
  const weight = Math.max(...performed.map((s) => s.weightKg ?? 0));

  if (item.durationSec && !item.reps) {
    const hitAll =
      completedSets && performed.every((s) => (s.durationSec ?? 0) >= item.durationSec! * 0.95);
    if (hitAll && avgRpe <= 8) {
      const durationSec = Math.min(Math.round(item.durationSec * 1.1), item.durationSec + 300);
      return {
        decision: 'progress',
        item: { ...item, durationSec },
        loadDeltaKg: 0,
        reason: 'Held every set — a little longer next week',
      };
    }
    return {
      decision: 'hold',
      item,
      loadDeltaKg: 0,
      reason: 'Own this duration before adding more',
    };
  }

  const target = item.reps ?? 0;
  const hitAllReps = completedSets && performed.every((s) => (s.reps ?? 0) >= target);
  const missedBadly = performed.some((s) => (s.reps ?? 0) < target * 0.7);

  if (hitAllReps && avgRpe <= 8) {
    if (weight > 0 && target >= repCap - 3) {
      const delta = Math.max(1, Math.round(weight * 0.05 * 2) / 2);
      return {
        decision: 'progress',
        item: { ...item, reps: Math.max(6, target - 3) },
        loadDeltaKg: delta,
        reason: `Strong week — add ${delta} kg and reset the reps`,
      };
    }
    if (target < repCap) {
      return {
        decision: 'progress',
        item: { ...item, reps: target + 1 },
        loadDeltaKg: 0,
        reason: 'All reps done — one more rep per set',
      };
    }
    return {
      decision: 'progress',
      item: { ...item, sets: Math.min(item.sets + 1, 5) },
      loadDeltaKg: 0,
      reason: 'Rep cap reached — one more set',
    };
  }
  if (missedBadly || avgRpe >= 9.5) {
    const delta = weight > 0 ? -Math.max(1, Math.round(weight * 0.1 * 2) / 2) : 0;
    return {
      decision: 'reduce',
      item: { ...item, reps: Math.max(1, target - 2) },
      loadDeltaKg: delta,
      reason: 'That was a grind — dialing back to rebuild momentum',
    };
  }
  return { decision: 'hold', item, loadDeltaKg: 0, reason: 'Repeat and own these numbers' };
}
