import type { Exercise } from '../catalog/types.ts';
import { regionLabel } from '../safety/contraindications.ts';
import { filterAllowedExercises } from '../safety/filterAllowedExercises.ts';
import { buildSafetyNotes } from '../safety/safetyNotes.ts';
import type { ActivityType, Goal } from '../schemas/enums.ts';
import type { Plan, PlanItem, PlanSession, Substitution } from '../schemas/plan.schema.ts';
import type { TrainingProfile } from '../schemas/profile.schema.ts';
import { buildSafetyContext, type PlanOptions } from './buildSafetyContext.ts';
import { estimateSessionMinutes } from './estimate.ts';
import { ACTIVITY_FALLBACKS, type BuilderContext, SESSION_BUILDERS } from './sessionBuilders.ts';
import { dayLayout, distributeActivities } from './weeklySplit.ts';

export const BLOCK_WEEKS = 4;

const GOAL_TITLE: Record<Goal, string> = {
  muscle_gain: 'Build Muscle',
  fat_loss: 'Lean & Strong',
  endurance: 'Endurance Engine',
  flexibility: 'Flexibility Flow',
  general_fitness: 'All-Round Fitness',
  mobility_recovery: 'Move Better, Recover',
};

/** Completes "built to …" in the plan summary. */
const GOAL_PURPOSE: Record<Goal, string> = {
  muscle_gain: 'build muscle and strength',
  fat_loss: 'burn fat while keeping your strength',
  endurance: 'grow your endurance',
  flexibility: 'improve your flexibility',
  general_fitness: 'build all-round fitness',
  mobility_recovery: 'ease stiffness and help you recover',
};

const ACTIVITY_NOUN: Record<ActivityType, string> = {
  strength: 'strength',
  running: 'running',
  yoga: 'yoga',
  pilates: 'Pilates',
  hiit: 'conditioning',
  mobility: 'mobility',
};

/**
 * Deterministic, rule-based plan generator.
 * Used for free users, as the AI fallback, and as the AI's reference shape.
 * Every exercise it emits comes from the injury-safe allowlist.
 */
export function generateFallbackPlan(
  profile: TrainingProfile,
  catalog: readonly Exercise[],
  options: PlanOptions,
): Plan {
  const safety = buildSafetyContext(profile, options);
  const allowed = filterAllowedExercises(catalog, safety);
  const variant = options.variant ?? 0;
  const activities = distributeActivities(profile.goal, profile.activities, profile.daysPerWeek);
  const days = dayLayout(activities.length);
  const usedInWeek = new Set<string>();
  const muscleSets = new Map<string, number>();
  const substitutions: Substitution[] = [];
  const totals = new Map<ActivityType, number>();
  activities.forEach((a) => totals.set(a, (totals.get(a) ?? 0) + 1));
  const seen = new Map<ActivityType, number>();

  const sessions: PlanSession[] = [];
  activities.forEach((activity, index) => {
    const occurrence = seen.get(activity) ?? 0;
    seen.set(activity, occurrence + 1);
    const ctx: BuilderContext = {
      allowed,
      catalog,
      safety,
      dose: {
        goal: profile.goal,
        experience: profile.experience,
        conservative: safety.conservative,
      },
      sessionMinutes: profile.sessionMinutes,
      variant,
      occurrence,
      totalOfActivity: totals.get(activity) ?? 1,
      usedInWeek,
      muscleSets,
      substitutions,
    };
    let draft = SESSION_BUILDERS[activity](ctx);
    for (const alt of ACTIVITY_FALLBACKS[activity]) {
      if (draft) break;
      draft = SESSION_BUILDERS[alt]({ ...ctx, occurrence: occurrence + index });
    }
    if (!draft) return;
    sessions.push({
      ...draft,
      day: days[index] ?? index,
      estimatedMinutes: estimateSessionMinutes(draft),
    });
  });

  enforceWeeklyVolume(sessions, catalog);

  if (sessions.length === 0) {
    throw new Error('No safe sessions could be generated for this profile');
  }

  const counts = new Map<string, number>();
  sessions.forEach((s) =>
    counts.set(ACTIVITY_NOUN[s.activity], (counts.get(ACTIVITY_NOUN[s.activity]) ?? 0) + 1),
  );
  const mix = [...counts.entries()].map(([noun, n]) => `${n} ${noun}`).join(', ');
  const protectedRegions = profile.conditions.map((c) => regionLabel(c.region));
  const summary =
    `A ${sessions.length}-day week (${mix}) built to ${GOAL_PURPOSE[profile.goal]}. ` +
    (protectedRegions.length
      ? `Every movement was screened to protect your ${protectedRegions.join(' and ')}. `
      : '') +
    `Weeks 1–3 progress gradually; week ${BLOCK_WEEKS} is a lighter deload so you come back stronger.`;

  return {
    title: `${GOAL_TITLE[profile.goal]} · Block ${variant + 1}`,
    summary,
    blockWeeks: BLOCK_WEEKS,
    sessions,
    substitutions,
    safetyNotes: buildSafetyNotes(profile.conditions, safety.conservative),
  };
}

/** Final pass: trims sets so no muscle exceeds the weekly hard-set budget, whatever the activity mix. */
function enforceWeeklyVolume(sessions: PlanSession[], catalog: readonly Exercise[]): void {
  const byId = new Map(catalog.map((e) => [e.id, e]));
  const totals = new Map<string, number>();
  for (const session of sessions) {
    const kept: PlanItem[] = [];
    for (const item of session.main) {
      const exercise = byId.get(item.exerciseId);
      if (!exercise || item.rpe < 6) {
        kept.push(item);
        continue;
      }
      const room = Math.min(
        ...exercise.primaryMuscles.map((m) => WEEKLY_HARD_SET_BUDGET - (totals.get(m) ?? 0)),
      );
      const sets = Math.min(item.sets, room);
      if (sets < 1) continue; // budget spent: drop the item
      for (const m of exercise.primaryMuscles) totals.set(m, (totals.get(m) ?? 0) + sets);
      kept.push(sets === item.sets ? item : { ...item, sets });
    }
    if (kept.length > 0) session.main = kept;
    session.estimatedMinutes = estimateSessionMinutes(session);
  }
}

const WEEKLY_HARD_SET_BUDGET = 20;
