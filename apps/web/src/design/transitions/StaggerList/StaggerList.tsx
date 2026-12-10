import type { ReactNode } from 'react';
import { type HTMLMotionProps, motion } from 'motion/react';

import { STAGGER } from '../../motion/durations';
import { fadeUp, staggerContainer } from '../../motion/variants';

export function StaggerList({
  children,
  stagger = STAGGER,
  className,
  ...rest
}: HTMLMotionProps<'div'> & { stagger?: number; children: ReactNode }) {
  return (
    <motion.div
      variants={staggerContainer(stagger)}
      initial="hidden"
      animate="show"
      className={className}
      {...rest}
    >
      {children}
    </motion.div>
  );
}

export function StaggerItem({
  children,
  className,
  ...rest
}: HTMLMotionProps<'div'> & { children: ReactNode }) {
  return (
    <motion.div variants={fadeUp} className={className} {...rest}>
      {children}
    </motion.div>
  );
}
