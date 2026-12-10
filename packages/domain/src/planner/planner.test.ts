import { describe, expect, it } from 'vitest';

import { EXERCISES, EXERCISES_BY_ID } from '../catalog/index.ts';
import { filterAllowedExercises } from '../safety/filterAllowedExercises.ts';
import { EMPTY_SCREENING, type TrainingProfile } from '../schemas/profile.schema.ts';
import { buildSafetyContext } from './buildSafetyContext.ts';
import { generateFallbackPlan } from './fallbackPlanner.ts';
import { validatePlan } from './validatePlan.ts';
import { distributeActivities } from './weeklySplit.ts';

const profile = (over: Partial<TrainingProfile> = {}): TrainingProfile => ({
  goal: 'muscle_gain',
  activities: ['strength', 'yoga'],
  daysPerWeek: 4,
  sessionMinutes: 45,
  equipment: ['dumbbells', 'bench', 'resistance_band'],
  experience: 'intermediate',
  conditions: [],
  screening: EMPTY_SCREENING,
  ...over,
});

const allIds = (plan: ReturnType<typeof generateFallbackPlan>) =>
  plan.sessions.flatMap((s) => [...s.warmup, ...s.main, ...s.cooldown].map((i) => i.exerciseId));

function validate(p: TrainingProfile, includePremium = false) {
  const plan = generateFallbackPlan(p, EXERCISES, { includePremium });
  const allowed = filterAllowedExercises(EXERCISES, buildSafetyContext(p, { includePremium }));
  return {
    plan,
    result: validatePlan(plan, {
      allowedIds: new Set(allowed.map((e) => e.id)),
      catalogById: EXERCISES_BY_ID,
      profile: p,
    }),
  };
}

describe('weekly split', () => {
  it('weights days by goal and includes every chosen activity', () => {
    const split = distributeActivities('muscle_gain', ['strength', 'yoga'], 4);
    expect(split.filter((a) => a === 'strength')).toHaveLength(3);
    expect(split).toContain('yoga');
  });
  it('avoids the same activity on back-to-back days where possible', () => {
    const split = distributeActivities('fat_loss', ['strength', 'hiit', 'running'], 5);
    for (let i = 1; i < split.length; i++) {
      if (split[i] === split[i - 1]) expect(new Set(split).size).toBe(1);
    }
  });
});

describe('fallback planner', () => {
  it('produces a valid plan for a typical user', () => {
    const { plan, result } = validate(profile());
    expect(result.ok ? [] : result.errors).toEqual([]);
    expect(plan.sessions).toHaveLength(4);
  });

  it('never prescribes contraindicated moves for a severe knee injury', () => {
    const p = profile({
      activities: ['strength', 'running', 'hiit'],
      goal: 'fat_loss',
      conditions: [{ region: 'knee', severity: 3 }],
    });
    const { plan, result } = validate(p);
    expect(result.ok ? [] : result.errors).toEqual([]);
    const ids = allIds(plan);
    for (const banned of [
      'bodyweight-squat',
      'reverse-lunge',
      'easy-run',
      'jumping-jack',
      'squat-jump',
    ]) {
      expect(ids).not.toContain(banned);
    }
    expect(plan.substitutions.length).toBeGreaterThan(0);
    expect(plan.safetyNotes.join(' ')).toMatch(/knee/);
  });

  it('never prescribes overhead pressing for a moderate shoulder injury and explains the swap', () => {
    const p = profile({
      equipment: ['dumbbells', 'barbell', 'bench'],
      conditions: [{ region: 'shoulder', severity: 2 }],
    });
    const { plan, result } = validate(p);
    expect(result.ok).toBe(true);
    expect(allIds(plan)).not.toContain('overhead-press');
  });

  it('keeps conservative users at moderate intensity', () => {
    const p = profile({ screening: { ...EMPTY_SCREENING, dizziness: true } });
    const { plan, result } = validate(p);
    expect(result.ok).toBe(true);
    for (const s of plan.sessions) for (const i of s.main) expect(i.rpe).toBeLessThanOrEqual(6);
  });

  it('fits the requested session length', () => {
    for (const minutes of [20, 30, 60]) {
      const { result } = validate(
        profile({
          sessionMinutes: minutes,
          activities: ['strength', 'pilates', 'hiit'],
          daysPerWeek: 3,
        }),
      );
      expect(result.ok ? [] : result.errors).toEqual([]);
    }
  });

  it('rotates exercises between blocks', () => {
    const p = profile({
      equipment: ['dumbbells', 'bench', 'resistance_band', 'kettlebell', 'barbell', 'box'],
    });
    const a = allIds(generateFallbackPlan(p, EXERCISES, { includePremium: true, variant: 0 }));
    const b = allIds(generateFallbackPlan(p, EXERCISES, { includePremium: true, variant: 1 }));
    expect(a.join()).not.toEqual(b.join());
  });

  it('generates valid plans across every goal × activity combination', () => {
    const goals = [
      'muscle_gain',
      'fat_loss',
      'endurance',
      'flexibility',
      'general_fitness',
      'mobility_recovery',
    ] as const;
    const acts = ['strength', 'running', 'yoga', 'pilates', 'hiit', 'mobility'] as const;
    for (const goal of goals) {
      for (const a of acts) {
        for (const days of [2, 3, 5]) {
          const { result } = validate(
            profile({ goal, activities: [a], daysPerWeek: days, equipment: [] }),
          );
          expect(result.ok ? [] : result.errors, `${goal}/${a}/${days}`).toEqual([]);
        }
      }
    }
  });

  it('rejects AI plans that sneak in disallowed exercises', () => {
    const p = profile({ conditions: [{ region: 'shoulder', severity: 3 }] });
    const plan = generateFallbackPlan(p, EXERCISES, { includePremium: false });
    plan.sessions[0]!.main[0]!.exerciseId = 'overhead-press';
    const allowed = filterAllowedExercises(
      EXERCISES,
      buildSafetyContext(p, { includePremium: false }),
    );
    const r = validatePlan(plan, {
      allowedIds: new Set(allowed.map((e) => e.id)),
      catalogById: EXERCISES_BY_ID,
      profile: p,
    });
    expect(r.ok).toBe(false);
  });
});
