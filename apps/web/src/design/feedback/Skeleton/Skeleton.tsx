import { type ReactNode, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';

import { cn } from '@shared/utils/cn';

export interface SkeletonProps {
  className?: string;
  /** circle | text line | block */
  shape?: 'block' | 'circle' | 'text';
}

/** Shimmering placeholder block (CSS-only gradient, GPU friendly). */
export function Skeleton({ className, shape = 'block' }: SkeletonProps) {
  return (
    <div
      aria-hidden
      className={cn(
        'skeleton',
        shape === 'circle' && 'rounded-full',
        shape === 'text' && 'h-3.5 rounded-full',
        shape === 'block' && 'rounded-lg',
        className,
      )}
    />
  );
}

export function SkeletonText({ lines = 3, className }: { lines?: number; className?: string }) {
  return (
    <div className={cn('space-y-2.5', className)} aria-hidden>
      {Array.from({ length: lines }, (_, i) => (
        <Skeleton key={i} shape="text" className={i === lines - 1 ? 'w-3/5' : 'w-full'} />
      ))}
    </div>
  );
}

export interface SkeletonSwapProps {
  loading: boolean;
  skeleton: ReactNode;
  children: ReactNode;
  /** Wait this long before showing the skeleton (avoids flicker on fast loads). */
  delayMs?: number;
  /** Once shown, keep the skeleton at least this long (avoids a flash). */
  minDisplayMs?: number;
  label?: string;
}

/**
 * Cross-fades a layout-matched skeleton into real content.
 * Delay-before-show + minimum display time prevent flicker.
 */
export function SkeletonSwap({
  loading,
  skeleton,
  children,
  delayMs = 150,
  minDisplayMs = 400,
  label = 'Loading',
}: SkeletonSwapProps) {
  const [visible, setVisible] = useState(false);
  const shownAt = useRef(0);

  useEffect(() => {
    if (loading) {
      const t = setTimeout(() => {
        shownAt.current = Date.now();
        setVisible(true);
      }, delayMs);
      return () => clearTimeout(t);
    }
    const remaining = Math.max(0, minDisplayMs - (Date.now() - shownAt.current));
    const t = setTimeout(() => setVisible(false), remaining);
    return () => clearTimeout(t);
  }, [loading, delayMs, minDisplayMs]);

  return (
    <AnimatePresence mode="wait" initial={false}>
      {visible ? (
        <motion.div
          key="skeleton"
          role="status"
          aria-label={label}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.18 } }}
        >
          {skeleton}
        </motion.div>
      ) : loading ? (
        <div key="blank" aria-busy="true" />
      ) : (
        <motion.div
          key="content"
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0, transition: { duration: 0.32, ease: [0.05, 0.7, 0.1, 1] } }}
        >
          {children}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
