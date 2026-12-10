import { describe, expect, it } from 'vitest';

import { currentDayStreak, daysSinceLastWorkout, weeklyStreak, weekStart } from './streaks.ts';

describe('streaks', () => {
  it('counts consecutive days and tolerates an empty today', () => {
    expect(currentDayStreak(['2026-12-08', '2026-12-09'], '2026-12-10')).toBe(2);
    expect(currentDayStreak(['2026-12-08', '2026-12-09', '2026-12-10'], '2026-12-10')).toBe(3);
    expect(currentDayStreak(['2026-12-07'], '2026-12-10')).toBe(0);
  });
  it('computes week starts on Monday', () => {
    expect(weekStart('2026-12-10')).toBe('2026-12-07');
    expect(weekStart('2026-12-07')).toBe('2026-12-07');
  });
  it('counts weekly streaks', () => {
    expect(weeklyStreak(['2026-12-01', '2026-11-24', '2026-12-08'], '2026-12-10')).toBe(3);
  });
  it('days since last workout', () => {
    expect(daysSinceLastWorkout(['2026-12-01', '2026-12-05'], '2026-12-10')).toBe(5);
    expect(daysSinceLastWorkout([], '2026-12-10')).toBeNull();
  });
});
