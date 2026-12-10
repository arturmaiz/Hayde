import { type ReactNode, useRef, useState } from 'react';
import { motion, useMotionValue, useTransform } from 'motion/react';

const THRESHOLD = 72;

export interface PullToRefreshProps {
  onRefresh: () => Promise<unknown>;
  children: ReactNode;
}

/** Touch pull-to-refresh with a custom spinning ring indicator. */
export function PullToRefresh({ onRefresh, children }: PullToRefreshProps) {
  const pull = useMotionValue(0);
  const start = useRef<number | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const rotate = useTransform(pull, [0, THRESHOLD], [0, 270]);
  const opacity = useTransform(pull, [0, THRESHOLD * 0.6], [0, 1]);
  const progress = useTransform(pull, [0, THRESHOLD], [0, 1]);

  return (
    <div
      onTouchStart={(e) => {
        if (window.scrollY <= 0 && !refreshing) start.current = e.touches[0]?.clientY ?? null;
      }}
      onTouchMove={(e) => {
        if (start.current === null) return;
        const dy = (e.touches[0]?.clientY ?? 0) - start.current;
        pull.set(dy > 0 ? Math.min(THRESHOLD * 1.4, dy * 0.5) : 0);
      }}
      onTouchEnd={async () => {
        start.current = null;
        if (pull.get() >= THRESHOLD) {
          setRefreshing(true);
          pull.set(THRESHOLD * 0.8);
          try {
            await onRefresh();
          } finally {
            setRefreshing(false);
            pull.set(0);
          }
        } else {
          pull.set(0);
        }
      }}
    >
      <motion.div
        style={{ height: pull, opacity }}
        className="flex items-end justify-center overflow-hidden"
        aria-hidden
      >
        <motion.svg
          viewBox="0 0 24 24"
          className="mb-2 size-7 text-accent"
          style={{ rotate }}
          animate={refreshing ? { rotate: 360 } : undefined}
          transition={refreshing ? { repeat: Infinity, duration: 0.8, ease: 'linear' } : undefined}
        >
          <motion.circle
            cx="12"
            cy="12"
            r="9"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
            style={{ pathLength: progress }}
          />
        </motion.svg>
      </motion.div>
      {children}
    </div>
  );
}
