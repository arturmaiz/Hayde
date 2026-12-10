/** 75 → "1:15", 3725 → "1:02:05" */
export function formatClock(totalSeconds: number): string {
  const s = Math.max(0, Math.round(totalSeconds));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  const pad = (n: number) => String(n).padStart(2, '0');
  return h > 0 ? `${h}:${pad(m)}:${pad(sec)}` : `${m}:${pad(sec)}`;
}

/** 45 → "45s", 90 → "1m 30s", 1800 → "30 min", 5400 → "1h 30m" */
export function formatDuration(totalSeconds: number): string {
  const s = Math.round(totalSeconds);
  if (s < 60) return `${s}s`;
  if (s < 600 && s % 60 !== 0) return `${Math.floor(s / 60)}m ${s % 60}s`;
  const minutes = Math.round(s / 60);
  if (minutes < 60) return `${minutes} min`;
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return m ? `${h}h ${m}m` : `${h}h`;
}

export function formatWeight(kg: number, units: 'metric' | 'imperial' = 'metric'): string {
  if (units === 'imperial') return `${Math.round(kg * 2.20462)} lb`;
  return `${Number.isInteger(kg) ? kg : kg.toFixed(1)} kg`;
}

/** Pace in seconds per km → "5:30 /km" */
export function formatPace(secPerKm: number): string {
  return `${formatClock(secPerKm)} /km`;
}

export function formatCompact(n: number): string {
  return new Intl.NumberFormat('en', { notation: 'compact', maximumFractionDigits: 1 }).format(n);
}

export function pluralize(n: number, one: string, many = `${one}s`): string {
  return `${n} ${n === 1 ? one : many}`;
}
