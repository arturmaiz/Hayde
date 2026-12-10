import type { Variants } from 'motion/react';

import { DURATION, STAGGER } from './durations';
import { EASE } from './easings';
import { SPRING } from './springs';

export const fadeUp: Variants = {
  hidden: { opacity: 0, y: 14 },
  show: { opacity: 1, y: 0, transition: { duration: DURATION.slow, ease: EASE.emphasized } },
  exit: { opacity: 0, y: -8, transition: { duration: DURATION.quick, ease: EASE.exit } },
};

export const fade: Variants = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { duration: DURATION.base, ease: EASE.standard } },
  exit: { opacity: 0, transition: { duration: DURATION.quick, ease: EASE.exit } },
};

export const scaleIn: Variants = {
  hidden: { opacity: 0, scale: 0.94 },
  show: { opacity: 1, scale: 1, transition: SPRING.gentle },
  exit: { opacity: 0, scale: 0.97, transition: { duration: DURATION.quick, ease: EASE.exit } },
};

export const staggerContainer = (stagger = STAGGER, delayChildren = 0.04): Variants => ({
  hidden: {},
  show: { transition: { staggerChildren: stagger, delayChildren } },
  exit: { transition: { staggerChildren: stagger / 2, staggerDirection: -1 } },
});

/** Direction-aware page slide: +1 = drill down (from right), -1 = back, 0 = tab switch (fade/scale). */
export const pageVariants: Variants = {
  initial: (dir: number) =>
    dir === 0 ? { opacity: 0, scale: 0.985, y: 6 } : { opacity: 0, x: dir * 36 },
  animate: {
    opacity: 1,
    x: 0,
    y: 0,
    scale: 1,
    transition: { duration: DURATION.slow, ease: EASE.emphasized },
  },
  exit: (dir: number) =>
    dir === 0
      ? { opacity: 0, transition: { duration: DURATION.quick, ease: EASE.exit } }
      : { opacity: 0, x: dir * -24, transition: { duration: DURATION.quick, ease: EASE.exit } },
};
