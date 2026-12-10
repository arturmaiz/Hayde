import { ACTIVITY_TYPES, type Assessment, type Exercise, isBlockedForSafety } from '@hayde/domain';

import type { LibraryFilters } from '../model/library.constants';

/** `pull_up_bar` → "Pull-up bar", `hip_flexors` → "Hip flexors". */
export function humanize(value: string): string {
  const text = value.replace(/^pull_up/, 'pull-up').replace(/_/g, ' ');
  return text.charAt(0).toUpperCase() + text.slice(1);
}

const normalize = (s: string) =>
  s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[_-]/g, ' ');

function haystack(e: Exercise): string {
  return normalize(
    [
      e.name,
      e.activity,
      ...e.patterns,
      ...e.primaryMuscles,
      ...e.secondaryMuscles,
      ...e.equipment,
    ].join(' '),
  );
}

/** Every word of the query must appear somewhere (name, activity, pattern, muscle, equipment). */
export function matchesQuery(e: Exercise, query: string): boolean {
  const words = normalize(query).split(/\s+/).filter(Boolean);
  if (words.length === 0) return true;
  const text = haystack(e);
  return words.every((w) => text.includes(w));
}

export type Assess = (exercise: Exercise) => Assessment | null;

/**
 * Applies the library filters. Results are grouped by activity, then easiest first; a text
 * query floats exercises whose NAME matches to the top.
 */
export function filterExercises(
  exercises: readonly Exercise[],
  filters: LibraryFilters,
  assess: Assess = () => null,
): Exercise[] {
  const q = normalize(filters.query.trim());
  const result = exercises.filter((e) => {
    if (filters.activity !== 'all' && e.activity !== filters.activity) return false;
    if (!matchesQuery(e, filters.query)) return false;
    if (filters.safeOnly || filters.myEquipment) {
      const a = assess(e);
      if (a && filters.safeOnly && isBlockedForSafety(a)) return false;
      if (a && filters.myEquipment && a.reasons.some((r) => r.kind === 'equipment')) return false;
    }
    return true;
  });
  const order = (e: Exercise) => ACTIVITY_TYPES.indexOf(e.activity);
  const nameHit = (e: Exercise) => (q && normalize(e.name).includes(q) ? 0 : 1);
  return result.sort(
    (a, b) =>
      nameHit(a) - nameHit(b) ||
      order(a) - order(b) ||
      a.difficulty - b.difficulty ||
      a.name.localeCompare(b.name),
  );
}
