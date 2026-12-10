/** Date helpers operating on local calendar days (YYYY-MM-DD) to stay timezone-correct. */
export function toDayKey(date: Date, timeZone = 'UTC'): string {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(date);
}

function shiftDay(key: string, delta: number): string {
  const d = new Date(`${key}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + delta);
  return d.toISOString().slice(0, 10);
}

/**
 * Current streak in "active weeks"-friendly days: consecutive days with a workout,
 * allowing today to be empty (the streak isn't broken until the day is over).
 */
export function currentDayStreak(dayKeys: Iterable<string>, today: string): number {
  const set = new Set(dayKeys);
  let cursor = set.has(today) ? today : shiftDay(today, -1);
  let streak = 0;
  while (set.has(cursor)) {
    streak++;
    cursor = shiftDay(cursor, -1);
  }
  return streak;
}

/** Consecutive ISO weeks (Mon-start) that contain at least `minPerWeek` workouts. */
export function weeklyStreak(dayKeys: Iterable<string>, today: string, minPerWeek = 1): number {
  const perWeek = new Map<string, number>();
  for (const key of dayKeys) {
    const wk = weekStart(key);
    perWeek.set(wk, (perWeek.get(wk) ?? 0) + 1);
  }
  let cursor = weekStart(today);
  let streak = (perWeek.get(cursor) ?? 0) >= minPerWeek ? 1 : 0;
  cursor = shiftDay(cursor, -7);
  while ((perWeek.get(cursor) ?? 0) >= minPerWeek) {
    streak++;
    cursor = shiftDay(cursor, -7);
  }
  return streak;
}

export function weekStart(key: string): string {
  const d = new Date(`${key}T12:00:00Z`);
  const dow = (d.getUTCDay() + 6) % 7; // Monday = 0
  return shiftDay(key, -dow);
}

export function daysBetween(fromKey: string, toKey: string): number {
  return Math.round(
    (Date.parse(`${toKey}T12:00:00Z`) - Date.parse(`${fromKey}T12:00:00Z`)) / 86_400_000,
  );
}

export function daysSinceLastWorkout(dayKeys: Iterable<string>, today: string): number | null {
  let latest: string | null = null;
  for (const k of dayKeys) if (!latest || k > latest) latest = k;
  return latest ? daysBetween(latest, today) : null;
}

export { shiftDay };
