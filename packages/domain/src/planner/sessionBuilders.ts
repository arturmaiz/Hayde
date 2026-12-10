import type { Exercise } from '../catalog/types.ts';
import {
  assessExercise,
  describeBlockReason,
  isBlockedForSafety,
} from '../safety/contraindications.ts';
import type { SafetyContext } from '../safety/safety.types.ts';
import { findSafeSubstitute } from '../safety/substitutions.ts';
import type { ActivityType, MovementPattern } from '../schemas/enums.ts';
import type { PlanItem, PlanSession, Substitution } from '../schemas/plan.schema.ts';
import {
  cardioItem,
  circuitItem,
  type DoseContext,
  holdItem,
  intervalItem,
  pilatesItem,
  strengthItem,
} from './dosing.ts';
import { estimateSessionMinutes } from './estimate.ts';
import { pickRotating, selectForSlot, type SelectionContext } from './selectExercise.ts';
import { HIIT_SLOTS, STRENGTH_TEMPLATES } from './templates/strengthTemplates.ts';

export interface BuilderContext {
  allowed: readonly Exercise[];
  catalog: readonly Exercise[];
  safety: SafetyContext;
  dose: DoseContext;
  sessionMinutes: number;
  variant: number;
  /** nth session of this activity in the week (0-based) */
  occurrence: number;
  totalOfActivity: number;
  usedInWeek: Set<string>;
  /** Hard sets per primary muscle so far this week (volume cap). */
  muscleSets: Map<string, number>;
  substitutions: Substitution[];
}

/** Keeps weekly hard sets per muscle within a productive, recoverable range. */
export const WEEKLY_SET_CAP = 18;

type Draft = Omit<PlanSession, 'day' | 'estimatedMinutes'>;

const by = (pool: readonly Exercise[], ...patterns: MovementPattern[]) =>
  pool.filter((e) => e.patterns.some((p) => patterns.includes(p)));
const ofActivity = (pool: readonly Exercise[], ...activities: ActivityType[]) =>
  pool.filter((e) => activities.includes(e.activity));

function warmup(ctx: BuilderContext, kind: 'general' | 'running'): PlanItem[] {
  const exclude = new Set<string>();
  const pool =
    kind === 'running'
      ? [
          ...ctx.allowed.filter((e) => e.id === 'marching' || e.id === 'a-skip'),
          ...by(ofActivity(ctx.allowed, 'mobility'), 'mobility'),
        ]
      : by(ofActivity(ctx.allowed, 'mobility', 'yoga'), 'mobility');
  return pickRotating(pool, 2, ctx.variant + ctx.occurrence, exclude).map((e) =>
    holdItem(e, 45, ctx.dose),
  );
}

function cooldown(ctx: BuilderContext): PlanItem[] {
  const pool = by(ofActivity(ctx.allowed, 'mobility', 'yoga'), 'flexibility');
  return pickRotating(pool, 2, ctx.variant + ctx.occurrence + 1, new Set()).map((e) =>
    holdItem(e, 40, ctx.dose),
  );
}

/** Trims lowest-priority items (end of list), then sets, until the session fits the time budget. */
function fitToTime(draft: Draft, minutes: number, minMain = 3): Draft {
  const session = { ...draft, main: [...draft.main] };
  while (estimateSessionMinutes(session) > minutes * 1.1 && session.main.length > minMain)
    session.main.pop();
  let guard = 0;
  while (estimateSessionMinutes(session) > minutes * 1.1 && guard++ < 4) {
    session.main = session.main.map((item) => ({
      ...item,
      sets: Math.max(item.durationSec && item.sets === 1 ? 1 : 2, item.sets - 1),
    }));
    if (session.warmup.length > 1) session.warmup = session.warmup.slice(0, 1);
    if (session.cooldown.length > 1) session.cooldown = session.cooldown.slice(0, 1);
  }
  return session;
}

/** Adds sets to holds/flows until the session uses most of the time budget. */
function fillToTime(draft: Draft, minutes: number, maxSets = 3): Draft {
  const session = { ...draft, main: [...draft.main] };
  let i = 0;
  let guard = 0;
  while (estimateSessionMinutes(session) < minutes * 0.8 && guard++ < 40) {
    const item = session.main[i % session.main.length]!;
    if (item.sets < maxSets)
      session.main[i % session.main.length] = { ...item, sets: item.sets + 1 };
    else if (session.main.every((m) => m.sets >= maxSets)) break;
    i++;
  }
  return fitToTime(session, minutes);
}

function idealFor(
  ctx: BuilderContext,
  slot: readonly MovementPattern[],
  sel: SelectionContext,
  excludeId?: string,
) {
  // What would we pick for an uninjured user with the same equipment and level?
  return selectForSlot(
    ctx.catalog.filter(
      (e) =>
        assessExercise(e, { ...ctx.safety, conditions: [], conservative: false, excludedIds: [] })
          .allowed,
    ),
    slot,
    ['strength'],
    {
      ...sel,
      usedInSession: new Set([...sel.usedInSession].filter((id) => id !== excludeId)),
      usedInWeek: new Set(),
    },
  );
}

function pushSubstitution(ctx: BuilderContext, ideal: Exercise, chosen: Exercise) {
  const assessment = assessExercise(ideal, ctx.safety);
  if (!isBlockedForSafety(assessment)) return;
  if (ctx.substitutions.some((s) => s.from === ideal.id)) return;
  const reason = assessment.reasons.find(
    (r) => r.kind === 'joint' || r.kind === 'impact' || r.kind === 'pain',
  )!;
  ctx.substitutions.push({ from: ideal.id, to: chosen.id, reason: describeBlockReason(reason) });
}

function capVolume(ctx: BuilderContext, exercise: Exercise, item: PlanItem): PlanItem | null {
  const room = Math.min(
    ...exercise.primaryMuscles.map((m) => WEEKLY_SET_CAP - (ctx.muscleSets.get(m) ?? 0)),
    item.sets,
  );
  if (room < 2) return null;
  for (const m of exercise.primaryMuscles)
    ctx.muscleSets.set(m, (ctx.muscleSets.get(m) ?? 0) + room);
  return { ...item, sets: room };
}

function recordSubstitution(
  ctx: BuilderContext,
  slot: readonly MovementPattern[],
  chosen: Exercise,
  sel: SelectionContext,
) {
  const ideal = idealFor(ctx, slot, sel, chosen.id);
  if (ideal && ideal.id !== chosen.id) pushSubstitution(ctx, ideal, chosen);
}

export function buildStrengthSession(ctx: BuilderContext): Draft | null {
  const template = STRENGTH_TEMPLATES[(ctx.occurrence + ctx.variant) % STRENGTH_TEMPLATES.length]!;
  const sel: SelectionContext = {
    goal: ctx.dose.goal,
    experience: ctx.dose.experience,
    variant: ctx.variant + ctx.occurrence,
    usedInSession: new Set(),
    usedInWeek: ctx.usedInWeek,
  };
  const main: PlanItem[] = [];
  for (const slot of template.slots) {
    let chosen = selectForSlot(ctx.allowed, slot, ['strength'], sel);
    if (chosen) {
      recordSubstitution(ctx, slot, chosen, sel);
    } else {
      // Nothing safe fits this slot: substitute the ideal move with its safest relative.
      const ideal = idealFor(ctx, slot, sel);
      const sub = ideal ? findSafeSubstitute(ideal, ctx.catalog, ctx.safety) : null;
      if (!ideal || !sub || sel.usedInSession.has(sub.exercise.id)) continue;
      chosen = sub.exercise;
      sel.usedInSession.add(chosen.id);
      ctx.usedInWeek.add(chosen.id);
      pushSubstitution(ctx, ideal, chosen);
    }
    const item = capVolume(ctx, chosen, strengthItem(chosen, ctx.dose));
    if (item) main.push(item);
  }
  if (main.length < 2) return null;
  return fitToTime(
    {
      title: template.title,
      focus: template.focus,
      activity: 'strength',
      warmup: warmup(ctx, 'general'),
      main,
      cooldown: cooldown(ctx),
    },
    ctx.sessionMinutes,
  );
}

export function buildHiitSession(ctx: BuilderContext): Draft | null {
  const sel: SelectionContext = {
    goal: ctx.dose.goal,
    experience: ctx.dose.experience,
    variant: ctx.variant + ctx.occurrence,
    usedInSession: new Set(),
    usedInWeek: new Set(),
  };
  const rounds =
    ctx.dose.experience === 'beginner' || ctx.dose.conservative
      ? 2
      : ctx.dose.experience === 'advanced'
        ? 4
        : 3;
  const main: PlanItem[] = [];
  for (const slot of HIIT_SLOTS) {
    const chosen =
      selectForSlot(ctx.allowed, slot, ['hiit'], sel) ??
      selectForSlot(
        ctx.allowed.filter((e) => e.equipment.length === 0),
        slot,
        ['strength'],
        sel,
      );
    if (chosen) main.push(circuitItem(chosen, ctx.dose, rounds));
  }
  if (main.length < 3) return null;
  return fitToTime(
    {
      title: 'Conditioning Circuit',
      focus: `${rounds} rounds · work hard, rest short`,
      activity: 'hiit',
      warmup: warmup(ctx, 'general'),
      main,
      cooldown: cooldown(ctx),
    },
    ctx.sessionMinutes,
  );
}

export function buildRunningSession(ctx: BuilderContext): Draft | null {
  const find = (id: string) => ctx.allowed.find((e) => e.id === id);
  const easy = find('easy-run');
  const walk = find('brisk-walk');
  const base = easy ?? walk;
  if (!base) return null;
  const minutes = Math.max(10, ctx.sessionMinutes - 10);
  const isLast = ctx.occurrence === ctx.totalOfActivity - 1 && ctx.totalOfActivity > 1;
  const isQuality = ctx.occurrence === 0 && ctx.totalOfActivity > 1;
  const main: PlanItem[] = [];
  let title = base === walk ? 'Aerobic Walk' : 'Easy Run';
  let focus = 'Conversational pace — build your aerobic engine';

  if (isQuality && easy) {
    const intervals = find('interval-run');
    const tempo = find('tempo-run');
    if (intervals && ctx.variant % 2 === 0) {
      title = 'Speed Intervals';
      focus = 'Fast repeats with full recoveries';
      main.push(cardioItem(easy, 8, 5, ctx.dose, 'Easy warm-up jog'));
      main.push(
        intervalItem(intervals, ctx.dose.experience === 'advanced' ? 8 : 6, 60, 90, ctx.dose),
      );
      main.push(cardioItem(easy, 5, 4, ctx.dose, 'Cool-down jog'));
    } else if (tempo) {
      title = 'Tempo Run';
      focus = 'Comfortably hard, steady effort';
      main.push(cardioItem(easy, 8, 5, ctx.dose, 'Easy warm-up jog'));
      main.push(cardioItem(tempo, Math.max(10, minutes - 16), 7, ctx.dose));
      main.push(cardioItem(easy, 5, 4, ctx.dose, 'Cool-down jog'));
    }
  }
  if (main.length === 0) {
    const long = isLast && ctx.dose.goal === 'endurance';
    if (long) {
      title = base === walk ? 'Long Walk' : 'Long Run';
      focus = 'Slow and steady — time on feet';
    }
    const drill = find('a-skip');
    if (drill && !long && ctx.dose.experience !== 'beginner')
      main.push(holdItem(drill, 20, ctx.dose, 3));
    main.push(cardioItem(base, long ? minutes * 1.4 : minutes, base === walk ? 4 : 5, ctx.dose));
  }
  return {
    title,
    focus,
    activity: 'running',
    warmup: warmup(ctx, 'running'),
    main,
    cooldown: cooldown(ctx),
  };
}

export function buildYogaSession(ctx: BuilderContext): Draft | null {
  const yoga = ofActivity(ctx.allowed, 'yoga').filter(
    (e) => e.id !== 'savasana' && e.id !== 'mountain-pose',
  );
  const count = Math.max(4, Math.min(8, Math.round(ctx.sessionMinutes / 5)));
  const exclude = new Set<string>();
  const poses = pickRotating(yoga, count, ctx.variant + ctx.occurrence, exclude);
  if (poses.length < 3) return null;
  const hold = ctx.dose.experience === 'beginner' ? 30 : 45;
  const opener = ctx.allowed.find((e) => e.id === 'mountain-pose');
  const closer = ctx.allowed.find((e) => e.id === 'savasana');
  return fillToTime(
    {
      title: ctx.dose.goal === 'flexibility' ? 'Deep Stretch Flow' : 'Balance & Breath Flow',
      focus: 'Move with your breath, hold with ease',
      activity: 'yoga',
      warmup: opener ? [holdItem(opener, 60, ctx.dose)] : [],
      main: poses.map((p) => holdItem(p, hold, ctx.dose, p.unilateral ? 1 : 2)),
      cooldown: closer ? [holdItem(closer, 180, ctx.dose)] : [],
    },
    ctx.sessionMinutes,
  );
}

export function buildPilatesSession(ctx: BuilderContext): Draft | null {
  const pool = [
    ...ofActivity(ctx.allowed, 'pilates'),
    ...ctx.allowed.filter(
      (e) => e.id === 'dead-bug' || e.id === 'bird-dog' || e.id === 'side-plank',
    ),
  ];
  const moves = pickRotating(
    pool,
    Math.min(7, Math.max(4, Math.round(ctx.sessionMinutes / 6))),
    ctx.variant + ctx.occurrence,
    new Set(),
  );
  if (moves.length < 3) return null;
  return fillToTime(
    {
      title: 'Core Control Pilates',
      focus: 'Precision, control and deep core strength',
      activity: 'pilates',
      warmup: warmup(ctx, 'general').slice(0, 1),
      main: moves.map((m) => pilatesItem(m, ctx.dose)),
      cooldown: cooldown(ctx),
    },
    ctx.sessionMinutes,
  );
}

export function buildMobilitySession(ctx: BuilderContext): Draft | null {
  const pool = ofActivity(ctx.allowed, 'mobility', 'yoga').filter(
    (e) => e.patterns.includes('mobility') || e.patterns.includes('flexibility'),
  );
  const moves = pickRotating(
    pool,
    Math.min(8, Math.max(4, Math.round(ctx.sessionMinutes / 4))),
    ctx.variant + ctx.occurrence,
    new Set(),
  );
  if (moves.length < 3) return null;
  return fillToTime(
    {
      title: 'Mobility Reset',
      focus: 'Restore range of motion and recover',
      activity: 'mobility',
      warmup: [],
      main: moves.map((m) => holdItem(m, 45, ctx.dose, 2)),
      cooldown: [],
    },
    ctx.sessionMinutes,
  );
}

export const SESSION_BUILDERS: Record<ActivityType, (ctx: BuilderContext) => Draft | null> = {
  strength: buildStrengthSession,
  hiit: buildHiitSession,
  running: buildRunningSession,
  yoga: buildYogaSession,
  pilates: buildPilatesSession,
  mobility: buildMobilitySession,
};

/** If an activity can't be built safely (e.g. running with a severe knee injury), try these instead. */
export const ACTIVITY_FALLBACKS: Record<ActivityType, ActivityType[]> = {
  strength: ['pilates', 'mobility'],
  hiit: ['strength', 'pilates', 'mobility'],
  running: ['hiit', 'strength', 'mobility'],
  yoga: ['mobility', 'pilates'],
  pilates: ['yoga', 'mobility'],
  mobility: ['yoga'],
};
