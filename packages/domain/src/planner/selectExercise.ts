import type { Exercise } from '../catalog/types.ts';
import type { ActivityType, ExperienceLevel, Goal } from '../schemas/enums.ts';
import type { Slot } from './templates/strengthTemplates.ts';

export interface SelectionContext {
  goal: Goal;
  experience: ExperienceLevel;
  /** Rotates choices between blocks so plans stay fresh. */
  variant: number;
  /** Ids already used this session (never repeated) */
  usedInSession: Set<string>;
  /** Ids used elsewhere this week (soft-avoided for variety) */
  usedInWeek: Set<string>;
}

const TARGET_DIFFICULTY: Record<ExperienceLevel, number> = {
  beginner: 1,
  intermediate: 2,
  advanced: 3,
};

function score(exercise: Exercise, slot: Slot, ctx: SelectionContext): number {
  const patternIndex = slot.findIndex((p) => exercise.patterns.includes(p));
  let s = 100 - patternIndex * 15;
  s -= Math.abs(exercise.difficulty - TARGET_DIFFICULTY[ctx.experience]) * 8;
  if (ctx.goal === 'muscle_gain' && exercise.equipment.length > 0) s += 6;
  if (ctx.usedInWeek.has(exercise.id)) s -= 12;
  return s;
}

/** Picks the best candidate for a slot; `variant` rotates between near-equal options. */
export function selectForSlot(
  pool: readonly Exercise[],
  slot: Slot,
  activities: readonly ActivityType[],
  ctx: SelectionContext,
): Exercise | undefined {
  const candidates = pool
    .filter(
      (e) =>
        activities.includes(e.activity) &&
        !ctx.usedInSession.has(e.id) &&
        e.patterns.some((p) => slot.includes(p)),
    )
    .map((e) => ({ e, s: score(e, slot, ctx) }))
    .sort((a, b) => b.s - a.s || a.e.id.localeCompare(b.e.id));
  if (candidates.length === 0) return undefined;
  const top = candidates.filter((c) => c.s >= candidates[0]!.s - 10).slice(0, 3);
  const chosen = top[ctx.variant % top.length]!.e;
  ctx.usedInSession.add(chosen.id);
  ctx.usedInWeek.add(chosen.id);
  return chosen;
}

/** Picks `count` distinct exercises from an activity pool, rotated by variant. */
export function pickRotating(
  pool: readonly Exercise[],
  count: number,
  variant: number,
  exclude: Set<string>,
): Exercise[] {
  const list = pool.filter((e) => !exclude.has(e.id));
  if (list.length === 0) return [];
  const offset = (variant * 2) % list.length;
  const rotated = [...list.slice(offset), ...list.slice(0, offset)];
  const out = rotated.slice(0, count);
  out.forEach((e) => exclude.add(e.id));
  return out;
}
