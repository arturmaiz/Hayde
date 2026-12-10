import { describe, expect, it } from 'vitest';

import { INITIAL_DRAFT } from '../model/onboarding.constants';
import type { OnboardingDraft } from '../model/onboarding.types';
import {
  aboutErrors,
  buildGenerationStages,
  canAdvance,
  draftToTrainingProfile,
  recommendedActivities,
} from './onboarding.utils';

const complete: OnboardingDraft = {
  ...INITIAL_DRAFT,
  goal: 'muscle_gain',
  activities: ['strength', 'mobility'],
  experience: 'beginner',
  birthYear: '1992',
  weightKg: '78.5',
  conditions: [{ region: 'knee', severity: 2 }],
  acceptedDisclaimer: true,
};

describe('recommendedActivities', () => {
  it('leads with the activity that best serves the goal', () => {
    expect(recommendedActivities('muscle_gain')[0]).toBe('strength');
    expect(recommendedActivities('endurance')[0]).toBe('running');
    expect(recommendedActivities('flexibility')).toContain('yoga');
  });

  it('never recommends more than three', () => {
    expect(recommendedActivities('general_fitness').length).toBeLessThanOrEqual(3);
  });
});

describe('canAdvance', () => {
  it('requires an answer on single-choice steps', () => {
    expect(canAdvance('goal', INITIAL_DRAFT)).toBe(false);
    expect(canAdvance('goal', complete)).toBe(true);
    expect(canAdvance('about', { ...complete, experience: null })).toBe(false);
  });

  it('allows skipping injuries but not the disclaimer', () => {
    expect(canAdvance('injuries', INITIAL_DRAFT)).toBe(true);
    expect(canAdvance('screening', INITIAL_DRAFT)).toBe(false);
  });

  it('blocks implausible body metrics', () => {
    expect(aboutErrors({ ...complete, heightCm: '20' }).heightCm).toBeDefined();
    expect(aboutErrors({ ...complete, birthYear: 'abc' }).birthYear).toBeDefined();
    expect(canAdvance('about', { ...complete, weightKg: '900' })).toBe(false);
    expect(aboutErrors(complete)).toEqual({});
  });
});

describe('draftToTrainingProfile', () => {
  it('parses numbers and drops empty optional fields', () => {
    const profile = draftToTrainingProfile(complete);
    expect(profile.birthYear).toBe(1992);
    expect(profile.weightKg).toBe(78.5);
    expect(profile.heightCm).toBeUndefined();
  });

  it('rejects an unfinished draft', () => {
    expect(() => draftToTrainingProfile(INITIAL_DRAFT)).toThrow();
  });
});

describe('buildGenerationStages', () => {
  it('names each protected region and the safe-exercise count', () => {
    const stages = buildGenerationStages(draftToTrainingProfile(complete));
    expect(stages[0]).toContain('build muscle');
    expect(stages.some((s) => s.includes('knee'))).toBe(true);
    expect(stages.some((s) => /Choosing from \d+ safe exercises/.test(s))).toBe(true);
  });
});
