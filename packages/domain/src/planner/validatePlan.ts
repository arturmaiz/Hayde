import type { Exercise } from '../catalog/types.ts';
import { type Plan, planSchema } from '../schemas/plan.schema.ts';
import type { TrainingProfile } from '../schemas/profile.schema.ts';
import { estimateSessionMinutes } from './estimate.ts';

export interface PlanValidationContext {
  allowedIds: ReadonlySet<string>;
  catalogById: ReadonlyMap<string, Exercise>;
  profile: TrainingProfile;
}

export type PlanValidationResult = { ok: true; plan: Plan } | { ok: false; errors: string[] };

const MAX_WEEKLY_HARD_SETS_PER_MUSCLE = 24;

/**
 * The safety net for ANY plan (AI or rules) before it reaches a user.
 * Schema-valid, only allowlisted exercises, sane volume, fits the schedule, has rest days.
 */
export function validatePlan(input: unknown, ctx: PlanValidationContext): PlanValidationResult {
  const parsed = planSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      errors: parsed.error.issues.map((i) => `${i.path.join('.')}: ${i.message}`),
    };
  }
  const plan = parsed.data;
  const errors: string[] = [];

  const days = plan.sessions.map((s) => s.day);
  if (new Set(days).size !== days.length) errors.push('Two sessions on the same day');
  if (plan.sessions.length > ctx.profile.daysPerWeek)
    errors.push('More sessions than requested training days');
  if (plan.sessions.length >= 7) errors.push('Plan has no rest day');

  const setsPerMuscle = new Map<string, number>();
  for (const session of plan.sessions) {
    const items = [...session.warmup, ...session.main, ...session.cooldown];
    for (const item of items) {
      if (!ctx.allowedIds.has(item.exerciseId)) {
        errors.push(`Exercise "${item.exerciseId}" is not allowed for this user`);
        continue;
      }
      const exercise = ctx.catalogById.get(item.exerciseId)!;
      if (exercise.measure === 'reps' && !item.reps)
        errors.push(`${item.exerciseId}: missing reps`);
      if (exercise.measure === 'time' && !item.durationSec)
        errors.push(`${item.exerciseId}: missing duration`);
      if (exercise.measure === 'distance' && !item.distanceM && !item.durationSec) {
        errors.push(`${item.exerciseId}: missing distance or duration`);
      }
      if (session.main.includes(item) && item.rpe >= 6) {
        for (const m of exercise.primaryMuscles)
          setsPerMuscle.set(m, (setsPerMuscle.get(m) ?? 0) + item.sets);
      }
    }
    const minutes = estimateSessionMinutes(session);
    if (minutes > ctx.profile.sessionMinutes * 1.35 + 5) {
      errors.push(
        `"${session.title}" takes ~${minutes} min, over the ${ctx.profile.sessionMinutes} min budget`,
      );
    }
  }
  for (const [muscle, sets] of setsPerMuscle) {
    if (sets > MAX_WEEKLY_HARD_SETS_PER_MUSCLE)
      errors.push(`Too much weekly volume for ${muscle} (${sets} sets)`);
  }

  return errors.length ? { ok: false, errors } : { ok: true, plan };
}
