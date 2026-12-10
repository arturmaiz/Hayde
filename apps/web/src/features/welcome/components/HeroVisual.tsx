import { motion } from 'motion/react';

import { NumberTicker, ProgressRing } from '@design/primitives';

/** Floating "phone card" stack showing the product: rings, today's session, a safety swap. */
export function HeroVisual() {
  return (
    <div className="relative mx-auto h-[420px] w-full max-w-sm" aria-hidden>
      <div className="absolute inset-10 rounded-full bg-accent/20 blur-3xl" />
      <motion.div
        initial={{ opacity: 0, y: 30, rotate: -4 }}
        animate={{ opacity: 1, y: 0, rotate: -4 }}
        transition={{ delay: 0.3, type: 'spring', stiffness: 120, damping: 18 }}
        className="glass absolute top-4 left-2 w-64 rounded-2xl border border-border-strong p-5 shadow-3"
      >
        <p className="text-xs font-medium text-muted uppercase">This week</p>
        <div className="mt-3 flex items-center gap-4">
          <ProgressRing
            label="Weekly goals"
            size={96}
            stroke={10}
            rings={[
              { value: 0.75, color: 'var(--accent)' },
              { value: 0.55, color: 'var(--act-running)' },
              { value: 0.9, color: 'var(--act-yoga)' },
            ]}
          />
          <div>
            <p className="text-3xl font-semibold">
              <NumberTicker value={12} />
              <span className="ml-1 text-base whitespace-nowrap text-muted">day streak</span>
            </p>
            <p className="mt-1 text-sm text-success">+18% volume</p>
          </div>
        </div>
      </motion.div>
      <motion.div
        initial={{ opacity: 0, y: 30, rotate: 3 }}
        animate={{ opacity: 1, y: 0, rotate: 3 }}
        transition={{ delay: 0.5, type: 'spring', stiffness: 120, damping: 18 }}
        className="absolute top-44 right-0 w-64 rounded-2xl border border-border-strong bg-surface-1 p-5 shadow-3"
      >
        <p className="text-xs font-medium text-strength uppercase">Today · Strength</p>
        <p className="mt-1 text-lg font-semibold">Full Body A</p>
        <ul className="mt-3 space-y-2 text-sm text-fg-2">
          <li className="flex justify-between">
            Box Squat <span className="tabular text-muted">3×10</span>
          </li>
          <li className="flex justify-between">
            Floor Press <span className="tabular text-muted">3×10</span>
          </li>
          <li className="flex justify-between">
            Band Row <span className="tabular text-muted">3×12</span>
          </li>
        </ul>
      </motion.div>
      <motion.div
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.9, type: 'spring', stiffness: 260, damping: 16 }}
        className="absolute bottom-6 left-6 flex items-center gap-2 rounded-full border border-success/30 bg-surface-2 px-4 py-2 text-sm shadow-2"
      >
        <span className="size-2 rounded-full bg-success" />
        Swapped lunges → box squat · protects your knee
      </motion.div>
    </div>
  );
}
