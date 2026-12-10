import type { PlanItem, PlanSession } from '../schemas/plan.schema.ts';

/** Week-by-week modulation of the block template. Week 4 is a deload. */
export function applyWeek(session: PlanSession, weekIndex: number, blockWeeks = 4): PlanSession {
  const isDeload = weekIndex >= blockWeeks && blockWeeks >= 3;
  const modulate = (item: PlanItem): PlanItem => {
    if (isDeload) {
      return {
        ...item,
        sets: Math.max(1, Math.round(item.sets * 0.6)),
        rpe: Math.max(3, item.rpe - 2),
      };
    }
    const step = Math.max(0, weekIndex - 1);
    return {
      ...item,
      ...(item.reps ? { reps: item.reps + (weekIndex === 3 ? 1 : 0) } : {}),
      ...(item.durationSec && item.sets === 1 && item.durationSec >= 600
        ? { durationSec: Math.round(item.durationSec * (1 + step * 0.08)) }
        : {}),
      rpe: Math.min(10, item.rpe + step * 0.5),
    };
  };
  return {
    ...session,
    main: session.main.map(modulate),
    focus: isDeload ? 'Deload week — lighter, crisper, recover' : session.focus,
  };
}

export function isDeloadWeek(weekIndex: number, blockWeeks = 4): boolean {
  return weekIndex >= blockWeeks && blockWeeks >= 3;
}
