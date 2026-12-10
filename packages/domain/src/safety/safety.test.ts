import { describe, expect, it } from 'vitest';

import { EXERCISES, getExercise } from '../catalog/index.ts';
import { EQUIPMENT } from '../schemas/enums.ts';
import { assessExercise } from './contraindications.ts';
import { filterAllowedExercises } from './filterAllowedExercises.ts';
import type { SafetyContext } from './safety.types.ts';
import { findSafeSubstitute } from './substitutions.ts';

const base: SafetyContext = {
  conditions: [],
  conservative: false,
  experience: 'advanced',
  equipment: [...EQUIPMENT],
  includePremium: true,
};

const ids = (ctx: SafetyContext) => filterAllowedExercises(EXERCISES, ctx).map((e) => e.id);

describe('safety engine', () => {
  it('allows everything for a healthy, fully-equipped advanced user', () => {
    expect(ids(base)).toHaveLength(EXERCISES.length);
  });

  it('severe shoulder injury removes overhead pressing and push-ups', () => {
    const allowed = ids({ ...base, conditions: [{ region: 'shoulder', severity: 3 }] });
    expect(allowed).not.toContain('overhead-press');
    expect(allowed).not.toContain('push-up');
    expect(allowed).not.toContain('landmine-press');
    expect(allowed).toContain('goblet-squat');
    expect(allowed).toContain('glute-bridge');
  });

  it('mild shoulder injury only removes overhead pressing', () => {
    const allowed = ids({ ...base, conditions: [{ region: 'shoulder', severity: 1 }] });
    expect(allowed).not.toContain('overhead-press');
    expect(allowed).toContain('landmine-press');
    expect(allowed).toContain('push-up');
  });

  it('severe knee injury removes deep knee flexion and impact', () => {
    const allowed = ids({ ...base, conditions: [{ region: 'knee', severity: 3 }] });
    for (const id of [
      'bodyweight-squat',
      'barbell-back-squat',
      'reverse-lunge',
      'squat-jump',
      'easy-run',
      'jumping-jack',
    ]) {
      expect(allowed).not.toContain(id);
    }
    expect(allowed).toContain('glute-bridge');
    expect(allowed).toContain('floor-press');
  });

  it('moderate knee keeps box squats but removes full squats', () => {
    const allowed = ids({ ...base, conditions: [{ region: 'knee', severity: 2 }] });
    expect(allowed).toContain('box-squat');
    expect(allowed).not.toContain('bodyweight-squat');
  });

  it('conservative mode blocks high impact and advanced moves', () => {
    const allowed = ids({ ...base, conservative: true });
    expect(allowed).not.toContain('burpee');
    expect(allowed).not.toContain('easy-run');
    expect(allowed).not.toContain('barbell-deadlift');
    expect(allowed).toContain('brisk-walk');
  });

  it('respects equipment but never requires a mat', () => {
    const allowed = ids({ ...base, equipment: [] });
    expect(allowed).not.toContain('goblet-squat');
    expect(allowed).toContain('dead-bug');
  });

  it('blocks premium exercises for free users and pain-flagged ones', () => {
    const r = assessExercise(getExercise('burpee')!, {
      ...base,
      includePremium: false,
      excludedIds: ['burpee'],
    });
    expect(r.reasons.map((x) => x.kind)).toEqual(expect.arrayContaining(['premium', 'pain']));
  });

  it('finds a gentler substitute via the regression chain', () => {
    const ctx: SafetyContext = { ...base, conditions: [{ region: 'shoulder', severity: 2 }] };
    const sub = findSafeSubstitute(getExercise('overhead-press')!, EXERCISES, ctx);
    expect(sub?.exercise.id).toBe('landmine-press');
    expect(sub?.reason).toMatch(/shoulder/);
  });

  it('substitutes stay safe for every blocked exercise', () => {
    const ctx: SafetyContext = {
      ...base,
      conditions: [
        { region: 'knee', severity: 3 },
        { region: 'wrist', severity: 2 },
      ],
    };
    for (const e of EXERCISES) {
      const sub = findSafeSubstitute(e, EXERCISES, ctx);
      if (sub) expect(assessExercise(sub.exercise, ctx).allowed, e.id).toBe(true);
    }
  });
});
