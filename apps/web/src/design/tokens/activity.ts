/** Mirrors the domain's activity types; the design layer stays free of business imports. */
export type ActivityKey = 'strength' | 'running' | 'yoga' | 'pilates' | 'hiit' | 'mobility';

/** Per-activity visual identity: CSS var (theme-aware), label and emoji-free glyph name. */
export const ACTIVITY_META: Record<ActivityKey, { label: string; cssVar: string; tw: string }> = {
  strength: { label: 'Strength', cssVar: 'var(--act-strength)', tw: 'text-strength' },
  running: { label: 'Running', cssVar: 'var(--act-running)', tw: 'text-running' },
  yoga: { label: 'Yoga', cssVar: 'var(--act-yoga)', tw: 'text-yoga' },
  pilates: { label: 'Pilates', cssVar: 'var(--act-pilates)', tw: 'text-pilates' },
  hiit: { label: 'HIIT', cssVar: 'var(--act-hiit)', tw: 'text-hiit' },
  mobility: { label: 'Mobility', cssVar: 'var(--act-mobility)', tw: 'text-mobility' },
};
