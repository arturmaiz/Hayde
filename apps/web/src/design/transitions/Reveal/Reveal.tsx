import type { ReactNode } from 'react';
import { motion } from 'motion/react';

import { DURATION } from '../../motion/durations';
import { EASE } from '../../motion/easings';

/** Fades content up the first time it scrolls into view. */
export function Reveal({
  children,
  delay = 0,
  className,
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
}) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-8% 0px' }}
      transition={{ duration: DURATION.slow, ease: EASE.emphasized, delay }}
    >
      {children}
    </motion.div>
  );
}
