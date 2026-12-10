import { describe, expect, it } from 'vitest';

import { formatClock, formatDuration, formatPace, formatWeight, pluralize } from './format';

describe('format', () => {
  it('formats clocks', () => {
    expect(formatClock(75)).toBe('1:15');
    expect(formatClock(3725)).toBe('1:02:05');
  });
  it('formats durations', () => {
    expect(formatDuration(45)).toBe('45s');
    expect(formatDuration(90)).toBe('1m 30s');
    expect(formatDuration(1800)).toBe('30 min');
    expect(formatDuration(5400)).toBe('1h 30m');
  });
  it('formats weight, pace and plurals', () => {
    expect(formatWeight(22.5)).toBe('22.5 kg');
    expect(formatWeight(20, 'imperial')).toBe('44 lb');
    expect(formatPace(330)).toBe('5:30 /km');
    expect(pluralize(1, 'set')).toBe('1 set');
    expect(pluralize(3, 'set')).toBe('3 sets');
  });
});
