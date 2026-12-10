import type { MovementPattern } from '../../schemas/enums.ts';

/** A slot accepts any of the listed patterns, in order of preference. */
export type Slot = readonly MovementPattern[];

export interface StrengthTemplate {
  title: string;
  focus: string;
  slots: readonly Slot[];
}

/** Rotating full-body templates (A/B/C). Slots are ordered by priority: low ones are trimmed first. */
export const STRENGTH_TEMPLATES: readonly StrengthTemplate[] = [
  {
    title: 'Full Body A',
    focus: 'Squat, push & pull',
    slots: [
      ['squat', 'lunge'],
      ['horizontal_push'],
      ['horizontal_pull'],
      ['hinge'],
      ['core_stability'],
      ['isolation_upper'],
    ],
  },
  {
    title: 'Full Body B',
    focus: 'Hinge, press & core',
    slots: [
      ['hinge'],
      ['vertical_push', 'horizontal_push'],
      ['vertical_pull', 'horizontal_pull'],
      ['lunge', 'squat'],
      ['core_flexion', 'core_stability'],
      ['carry', 'isolation_lower'],
    ],
  },
  {
    title: 'Full Body C',
    focus: 'Single-leg & stability',
    slots: [
      ['lunge', 'squat'],
      ['horizontal_push', 'vertical_push'],
      ['horizontal_pull'],
      ['hinge'],
      ['isolation_lower', 'carry'],
      ['core_stability'],
    ],
  },
];

export const HIIT_SLOTS: readonly Slot[] = [
  ['plyometric', 'locomotion'],
  ['squat', 'lunge'],
  ['core_stability'],
  ['horizontal_push', 'hinge'],
  ['locomotion', 'plyometric'],
  ['lunge', 'core_flexion'],
];
