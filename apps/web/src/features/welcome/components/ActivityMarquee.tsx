import { motion } from 'motion/react';

import { ACTIVITY_META } from '@design/tokens';

const ITEMS = Object.values(ACTIVITY_META);

/** Infinite, gently scrolling ribbon of supported activities. */
export function ActivityMarquee() {
  const row = [...ITEMS, ...ITEMS, ...ITEMS];
  return (
    <div
      className="relative overflow-hidden [mask-image:linear-gradient(90deg,transparent,black_12%,black_88%,transparent)] py-2"
      aria-label="Supported activities"
    >
      <motion.div
        className="flex w-max gap-3"
        animate={{ x: ['0%', '-33.333%'] }}
        transition={{ duration: 28, repeat: Infinity, ease: 'linear' }}
      >
        {row.map((a, i) => (
          <span
            key={i}
            className="inline-flex h-10 items-center gap-2 rounded-full border border-border px-4 text-sm font-medium"
            aria-hidden={i >= ITEMS.length}
          >
            <span className="size-2 rounded-full" style={{ background: a.cssVar }} />
            {a.label}
          </span>
        ))}
      </motion.div>
    </div>
  );
}
