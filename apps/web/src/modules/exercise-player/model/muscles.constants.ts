import type { MuscleGroup } from '@hayde/domain';

import type { Segment } from './rig.constants';

/** Where each muscle group lives on the mannequin, for highlighting worked muscles. */
export const MUSCLE_SEGMENTS: Record<MuscleGroup, readonly Segment[]> = {
  chest: ['chest'],
  lats: ['chest'],
  upper_back: ['chest'],
  shoulders: ['deltL', 'deltR'],
  biceps: ['upperArmL', 'upperArmR'],
  triceps: ['upperArmL', 'upperArmR'],
  forearms: ['forearmL', 'forearmR'],
  core: ['abdomen'],
  obliques: ['abdomen'],
  lower_back: ['abdomen'],
  glutes: ['pelvis'],
  quads: ['thighL', 'thighR'],
  hamstrings: ['thighL', 'thighR'],
  adductors: ['thighL', 'thighR'],
  hip_flexors: ['pelvis'],
  calves: ['shinL', 'shinR'],
};

export type Emphasis = 'primary' | 'secondary';

/** Segment → emphasis. Primary wins when a segment hosts both. */
export function muscleEmphasis(
  primary: readonly MuscleGroup[],
  secondary: readonly MuscleGroup[],
): Map<Segment, Emphasis> {
  const map = new Map<Segment, Emphasis>();
  for (const m of secondary) for (const s of MUSCLE_SEGMENTS[m]) map.set(s, 'secondary');
  for (const m of primary) for (const s of MUSCLE_SEGMENTS[m]) map.set(s, 'primary');
  return map;
}
