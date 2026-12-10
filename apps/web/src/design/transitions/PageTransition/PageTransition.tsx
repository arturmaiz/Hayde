import { type ReactNode, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';

import { pageVariants } from '../../motion/variants';
import { routeDepth } from './navDirection';

export interface PageTransitionProps {
  /** Usually location.pathname */
  routeKey: string;
  children: ReactNode;
}

/**
 * Direction-aware route transitions: deeper routes slide in from the right,
 * going back slides from the left, tab switches fade-scale.
 */
export function PageTransition({ routeKey, children }: PageTransitionProps) {
  const [prevKey, setPrevKey] = useState(routeKey);
  const [dir, setDir] = useState(0);
  if (prevKey !== routeKey) {
    // Adjust state during render (React-recommended pattern for derived transitions).
    const a = routeDepth(prevKey);
    const b = routeDepth(routeKey);
    setPrevKey(routeKey);
    setDir(b > a ? 1 : b < a ? -1 : 0);
  }
  return (
    <AnimatePresence mode="wait" initial={false} custom={dir}>
      <motion.div
        key={routeKey}
        custom={dir}
        variants={pageVariants}
        initial="initial"
        animate="animate"
        exit="exit"
        onAnimationStart={() => window.scrollTo({ top: 0 })}
      >
        {children}
      </motion.div>
    </AnimatePresence>
  );
}
