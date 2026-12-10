import type { Exercise } from '../catalog/types.ts';
import type { ExperienceLevel, Goal } from '../schemas/enums.ts';
import type { PlanItem } from '../schemas/plan.schema.ts';

interface StrengthDose {
  sets: number;
  reps: number;
  holdSec: number;
  restSec: number;
  rpe: number;
}

const STRENGTH_DOSE: Record<Goal, StrengthDose> = {
  muscle_gain: { sets: 4, reps: 10, holdSec: 45, restSec: 90, rpe: 8 },
  fat_loss: { sets: 3, reps: 12, holdSec: 40, restSec: 60, rpe: 7.5 },
  endurance: { sets: 3, reps: 15, holdSec: 45, restSec: 45, rpe: 7 },
  flexibility: { sets: 2, reps: 12, holdSec: 30, restSec: 60, rpe: 6 },
  general_fitness: { sets: 3, reps: 10, holdSec: 40, restSec: 75, rpe: 7 },
  mobility_recovery: { sets: 2, reps: 10, holdSec: 30, restSec: 60, rpe: 6 },
};

export interface DoseContext {
  goal: Goal;
  experience: ExperienceLevel;
  conservative: boolean;
}

/** Caps intensity for beginners and for users who should get medical clearance. */
export function capRpe(rpe: number, ctx: DoseContext): number {
  let value = rpe;
  if (ctx.experience === 'beginner') value -= 1;
  if (ctx.conservative) value = Math.min(value, 6);
  return Math.max(3, Math.round(value * 2) / 2);
}

function eachSide(exercise: Exercise): string | undefined {
  return exercise.unilateral ? 'Each side' : undefined;
}

export function strengthItem(exercise: Exercise, ctx: DoseContext): PlanItem {
  const dose = STRENGTH_DOSE[ctx.goal];
  const sets = ctx.experience === 'beginner' ? Math.max(2, dose.sets - 1) : dose.sets;
  const base = { exerciseId: exercise.id, sets, restSec: dose.restSec, rpe: capRpe(dose.rpe, ctx) };
  const notes = eachSide(exercise);
  if (exercise.measure === 'time') {
    const hold = ctx.experience === 'beginner' ? Math.round(dose.holdSec * 0.75) : dose.holdSec;
    return { ...base, durationSec: hold, ...(notes ? { notes } : {}) };
  }
  return { ...base, reps: dose.reps, ...(notes ? { notes } : {}) };
}

export function circuitItem(exercise: Exercise, ctx: DoseContext, rounds: number): PlanItem {
  const work = ctx.experience === 'advanced' ? 40 : ctx.experience === 'beginner' ? 25 : 30;
  const base = {
    exerciseId: exercise.id,
    sets: rounds,
    restSec: ctx.conservative ? 40 : 20,
    rpe: capRpe(8, ctx),
  };
  return exercise.measure === 'reps' ? { ...base, reps: 10 } : { ...base, durationSec: work };
}

export function holdItem(
  exercise: Exercise,
  seconds: number,
  ctx: DoseContext,
  sets = 1,
): PlanItem {
  const notes = eachSide(exercise);
  if (exercise.measure === 'reps') {
    return {
      exerciseId: exercise.id,
      sets,
      reps: 8,
      restSec: 15,
      rpe: capRpe(4, ctx),
      ...(notes ? { notes } : {}),
    };
  }
  return {
    exerciseId: exercise.id,
    sets,
    durationSec: seconds,
    restSec: 10,
    rpe: capRpe(4, ctx),
    ...(notes ? { notes } : {}),
  };
}

export function pilatesItem(exercise: Exercise, ctx: DoseContext): PlanItem {
  const notes = eachSide(exercise);
  const base = {
    exerciseId: exercise.id,
    sets: 2,
    restSec: 30,
    rpe: capRpe(5.5, ctx),
    ...(notes ? { notes } : {}),
  };
  return exercise.measure === 'reps' ? { ...base, reps: 10 } : { ...base, durationSec: 45 };
}

export function cardioItem(
  exercise: Exercise,
  minutes: number,
  rpe: number,
  ctx: DoseContext,
  notes?: string,
): PlanItem {
  return {
    exerciseId: exercise.id,
    sets: 1,
    durationSec: Math.round(minutes * 60),
    restSec: 0,
    rpe: capRpe(rpe, ctx),
    ...(notes ? { notes } : {}),
  };
}

export function intervalItem(
  exercise: Exercise,
  reps: number,
  workSec: number,
  restSec: number,
  ctx: DoseContext,
): PlanItem {
  return {
    exerciseId: exercise.id,
    sets: reps,
    durationSec: workSec,
    restSec,
    rpe: capRpe(8.5, ctx),
    notes: 'Easy jog or walk during recoveries',
  };
}
