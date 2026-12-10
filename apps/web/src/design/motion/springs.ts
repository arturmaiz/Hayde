import type { Transition } from 'motion/react';

/** Spring presets — physical motion for direct manipulation and feedback. */
export const SPRING = {
  snappy: { type: 'spring', stiffness: 520, damping: 34, mass: 0.8 },
  gentle: { type: 'spring', stiffness: 220, damping: 28 },
  bouncy: { type: 'spring', stiffness: 420, damping: 16 },
  layout: { type: 'spring', stiffness: 380, damping: 36 },
} as const satisfies Record<string, Transition>;
