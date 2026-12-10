import { describe, expect, it } from 'vitest';

import { assessExercise, EXERCISES, getExercise, type SafetyContext } from '@hayde/domain';

import { DEFAULT_FILTERS } from '../model/library.constants';
import { filterExercises, humanize, matchesQuery } from './library.utils';

const squat = getExercise('bodyweight-squat')!;

describe('humanize', () => {
  it('turns enum values into labels', () => {
    expect(humanize('pull_up_bar')).toBe('Pull-up bar');
    expect(humanize('hip_flexors')).toBe('Hip flexors');
  });
});

describe('matchesQuery', () => {
  it('matches name, muscles and equipment, every word required', () => {
    expect(matchesQuery(squat, 'squat')).toBe(true);
    expect(matchesQuery(squat, 'QUADS glutes')).toBe(true);
    expect(matchesQuery(squat, 'squat dumbbells')).toBe(false);
    expect(matchesQuery(getExercise('pull-up')!, 'pull up bar')).toBe(true);
    expect(matchesQuery(squat, '   ')).toBe(true);
  });
});

describe('filterExercises', () => {
  it('returns the whole catalog by default, grouped by activity', () => {
    const all = filterExercises(EXERCISES, DEFAULT_FILTERS);
    expect(all).toHaveLength(EXERCISES.length);
    expect(all[0]!.activity).toBe('strength');
    expect(all.at(-1)!.activity).toBe('mobility');
  });

  it('filters by activity', () => {
    const yoga = filterExercises(EXERCISES, { ...DEFAULT_FILTERS, activity: 'yoga' });
    expect(yoga.length).toBeGreaterThan(0);
    expect(yoga.every((e) => e.activity === 'yoga')).toBe(true);
  });

  it('floats name matches above muscle matches', () => {
    const result = filterExercises(EXERCISES, { ...DEFAULT_FILTERS, query: 'squat' });
    expect(result[0]!.name.toLowerCase()).toContain('squat');
  });

  it('hides exercises that are unsafe for the user when asked', () => {
    const ctx: SafetyContext = {
      conditions: [{ region: 'knee', severity: 3 }],
      conservative: false,
      experience: 'intermediate',
      equipment: [],
      includePremium: true,
    };
    const assess = (e: (typeof EXERCISES)[number]) => assessExercise(e, ctx);
    const safe = filterExercises(EXERCISES, { ...DEFAULT_FILTERS, safeOnly: true }, assess);
    expect(safe.some((e) => e.id === 'bodyweight-squat')).toBe(false);
    expect(safe.length).toBeGreaterThan(0);
    // Equipment alone is not a safety block.
    expect(safe.some((e) => e.equipment.includes('dumbbells'))).toBe(true);

    const mine = filterExercises(EXERCISES, { ...DEFAULT_FILTERS, myEquipment: true }, assess);
    expect(mine.every((e) => e.equipment.every((q) => q === 'mat'))).toBe(true);
  });
});
