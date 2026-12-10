import { describe, expect, it } from 'vitest';

import { EXERCISES, EXERCISES_BY_ID } from './index.ts';

describe('exercise catalog', () => {
  it('has unique ids', () => {
    expect(EXERCISES_BY_ID.size).toBe(EXERCISES.length);
  });

  it('only references existing regressions / progressions', () => {
    for (const e of EXERCISES) {
      if (e.regressionId) expect(EXERCISES_BY_ID.has(e.regressionId), e.id).toBe(true);
      if (e.progressionId) expect(EXERCISES_BY_ID.has(e.progressionId), e.id).toBe(true);
    }
  });

  it('regressions never load any joint more than the original', () => {
    for (const e of EXERCISES) {
      if (!e.regressionId) continue;
      const r = EXERCISES_BY_ID.get(e.regressionId)!;
      for (const [region, load] of Object.entries(r.jointLoad)) {
        expect(load, `${r.id} vs ${e.id} @ ${region}`).toBeLessThanOrEqual(
          e.jointLoad[region as keyof typeof e.jointLoad] ?? 3,
        );
      }
    }
  });

  it('has cues and slug-safe ids', () => {
    for (const e of EXERCISES) {
      expect(e.id).toMatch(/^[a-z0-9-]+$/);
      expect(e.cues.length).toBeGreaterThan(0);
    }
  });

  it('covers every activity with free exercises', () => {
    for (const activity of ['strength', 'running', 'yoga', 'pilates', 'hiit', 'mobility']) {
      expect(EXERCISES.some((e) => e.activity === activity && !e.isPremium)).toBe(true);
    }
  });
});
