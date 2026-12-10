import type { PlanItem, PlanSession } from '../schemas/plan.schema.ts';

const SECONDS_PER_REP = 4;
const TRANSITION_SEC = 30;

/** Rough wall-clock time for one prescribed item, in minutes. */
export function estimateItemMinutes(item: PlanItem): number {
  let perSet = 0;
  if (item.durationSec) perSet = item.durationSec;
  else if (item.reps) perSet = item.reps * SECONDS_PER_REP;
  else if (item.distanceM) perSet = item.distanceM / 2.8; // ~6 min/km
  const multiplier = item.notes?.toLowerCase().includes('each side') ? 2 : 1;
  const total =
    item.sets * perSet * multiplier + Math.max(0, item.sets - 1) * item.restSec + TRANSITION_SEC;
  return total / 60;
}

export function estimateSessionMinutes(
  session: Pick<PlanSession, 'warmup' | 'main' | 'cooldown'>,
): number {
  const all = [...session.warmup, ...session.main, ...session.cooldown];
  return Math.max(5, Math.round(all.reduce((sum, item) => sum + estimateItemMinutes(item), 0)));
}
