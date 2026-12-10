import type { HealthCondition } from '../schemas/profile.schema.ts';
import { regionLabel } from './contraindications.ts';

const SEVERITY_WORD = { 1: 'mild', 2: 'moderate', 3: 'significant' } as const;

/** Human, non-alarming notes shown with a plan. */
export function buildSafetyNotes(
  conditions: readonly HealthCondition[],
  conservative: boolean,
): string[] {
  const notes = conditions.map(
    (c) =>
      `Your ${regionLabel(c.region)} (${SEVERITY_WORD[c.severity]}) is protected: movements that load it beyond its tolerance were removed or swapped.`,
  );
  if (conservative) {
    notes.unshift(
      'Your health answers suggest checking with a doctor before intense exercise. Until then, your plan keeps intensity moderate and impact low.',
    );
  }
  if (conditions.length > 0) {
    notes.push(
      'Stop any exercise that causes sharp pain and use “This hurts” to swap it instantly.',
    );
  }
  return notes;
}
