import type { ActivityType, Goal } from '../schemas/enums.ts';
import { DAY_LAYOUTS, GOAL_ACTIVITY_WEIGHTS } from './templates/goalWeights.ts';

const MIN_SELECTED_WEIGHT = 0.3;

/**
 * Distributes `days` sessions across the user's chosen activities, weighted by the goal.
 * Every selected activity gets at least one day when there are enough days (D'Hondt for the rest).
 */
export function distributeActivities(
  goal: Goal,
  activities: readonly ActivityType[],
  days: number,
): ActivityType[] {
  const weights = activities.map((activity) => ({
    activity,
    weight: Math.max(GOAL_ACTIVITY_WEIGHTS[goal][activity] ?? 0, MIN_SELECTED_WEIGHT),
  }));
  weights.sort((a, b) => b.weight - a.weight);

  const counts = new Map<ActivityType, number>();
  const result: ActivityType[] = [];
  for (const { activity } of weights.slice(0, days)) {
    counts.set(activity, 1);
    result.push(activity);
  }
  while (result.length < days) {
    let best = weights[0]!;
    let bestQuotient = -1;
    for (const w of weights) {
      const q = w.weight / ((counts.get(w.activity) ?? 0) + 1);
      if (q > bestQuotient) {
        bestQuotient = q;
        best = w;
      }
    }
    counts.set(best.activity, (counts.get(best.activity) ?? 0) + 1);
    result.push(best.activity);
  }
  return interleave(result);
}

/** Orders sessions so the same activity rarely lands on consecutive days. */
function interleave(list: ActivityType[]): ActivityType[] {
  const buckets = new Map<ActivityType, number>();
  for (const a of list) buckets.set(a, (buckets.get(a) ?? 0) + 1);
  const out: ActivityType[] = [];
  while (out.length < list.length) {
    const last = out[out.length - 1];
    const sorted = [...buckets.entries()].filter(([, n]) => n > 0).sort((a, b) => b[1] - a[1]);
    const pick = sorted.find(([a]) => a !== last) ?? sorted[0]!;
    out.push(pick[0]);
    buckets.set(pick[0], pick[1] - 1);
  }
  return out;
}

export function dayLayout(days: number): number[] {
  return DAY_LAYOUTS[Math.min(6, Math.max(1, days))] ?? [0, 2, 4];
}
