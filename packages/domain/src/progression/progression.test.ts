import { describe, expect, it } from 'vitest';

import type { PlanItem, PlanSession } from '../schemas/plan.schema.ts';
import { applyWeek } from './deload.ts';
import { estimateOneRepMax, nextPrescription } from './overload.ts';

const item: PlanItem = { exerciseId: 'goblet-squat', sets: 3, reps: 10, restSec: 90, rpe: 8 };
const sets = (reps: number, rpe = 7, weightKg = 20, painFlag = false) =>
  [1, 2, 3].map((n) => ({
    exerciseId: 'goblet-squat',
    setNumber: n,
    reps,
    rpe,
    weightKg,
    painFlag,
  }));

describe('progression', () => {
  it('adds a rep when all reps were completed comfortably', () => {
    const r = nextPrescription(item, sets(10));
    expect(r.decision).toBe('progress');
    expect(r.item.reps).toBe(11);
  });
  it('adds load and resets reps near the rep cap', () => {
    const r = nextPrescription({ ...item, reps: 12 }, sets(12, 7, 20));
    expect(r.loadDeltaKg).toBeGreaterThan(0);
    expect(r.item.reps).toBe(9);
  });
  it('holds after a small miss and reduces after a big miss', () => {
    expect(nextPrescription(item, sets(9)).decision).toBe('hold');
    expect(nextPrescription(item, sets(5)).decision).toBe('reduce');
  });
  it('replaces on pain', () => {
    expect(nextPrescription(item, sets(10, 7, 20, true)).decision).toBe('replace');
  });
  it('estimates 1RM with Epley', () => {
    expect(estimateOneRepMax(100, 5)).toBeCloseTo(116.7, 1);
    expect(estimateOneRepMax(100, 1)).toBe(100);
  });
  it('deloads in week 4', () => {
    const session: PlanSession = {
      day: 0,
      title: 'A',
      focus: 'x',
      activity: 'strength',
      estimatedMinutes: 40,
      warmup: [],
      main: [item],
      cooldown: [],
    };
    const w4 = applyWeek(session, 4);
    expect(w4.main[0]!.sets).toBe(2);
    expect(w4.main[0]!.rpe).toBe(6);
    expect(applyWeek(session, 3).main[0]!.rpe).toBe(9);
  });
});
