import { useEffect, useState } from 'react';
import { Check } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';

import { cn } from '@shared/utils/cn';

import { SPRING } from '../../motion/springs';

export interface PlanGenerationLoaderProps {
  /** Narrative stages, e.g. ["Analyzing your goals", "Protecting your knee", …] */
  stages: string[];
  /** When true, remaining stages complete quickly and onComplete fires. */
  done: boolean;
  onComplete?: () => void;
  /** Typical time per stage while waiting (ms). */
  stageMs?: number;
}

/**
 * The showcase loader for AI plan generation (6–15 s): a living orb, a stage checklist
 * that ticks off as work progresses, and a progress bar that never stalls visually.
 */
export function PlanGenerationLoader({
  stages,
  done,
  onComplete,
  stageMs = 1900,
}: PlanGenerationLoaderProps) {
  const [active, setActive] = useState(0);

  useEffect(() => {
    if (done) {
      if (active >= stages.length) {
        const t = setTimeout(() => onComplete?.(), 650);
        return () => clearTimeout(t);
      }
      const t = setTimeout(() => setActive((a) => a + 1), 280);
      return () => clearTimeout(t);
    }
    // Hold on the last stage until the server responds.
    if (active >= stages.length - 1) return;
    const t = setTimeout(() => setActive((a) => a + 1), stageMs);
    return () => clearTimeout(t);
  }, [active, done, stages.length, stageMs, onComplete]);

  const progress = Math.min(1, (active + (done ? 0 : 0.5)) / stages.length);

  return (
    <div role="status" aria-live="polite" className="flex w-full max-w-sm flex-col items-center">
      <Orb complete={active >= stages.length} />
      <ol className="mt-10 w-full space-y-3">
        {stages.map((stage, i) => {
          const state = i < active ? 'done' : i === active ? 'active' : 'pending';
          return (
            <motion.li
              key={stage}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: state === 'pending' ? 0.4 : 1, x: 0 }}
              transition={{ delay: i * 0.08 }}
              className="flex items-center gap-3"
            >
              <span
                className={cn(
                  'grid size-6 shrink-0 place-items-center rounded-full border-2 transition-colors duration-300',
                  state === 'done'
                    ? 'border-accent bg-accent text-on-accent'
                    : state === 'active'
                      ? 'border-accent'
                      : 'border-border-strong',
                )}
              >
                <AnimatePresence>
                  {state === 'done' ? (
                    <motion.span
                      key="c"
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={SPRING.bouncy}
                    >
                      <Check className="size-3.5" strokeWidth={3} aria-hidden />
                    </motion.span>
                  ) : state === 'active' ? (
                    <motion.span
                      key="a"
                      className="size-2 rounded-full bg-accent"
                      animate={{ scale: [1, 1.5, 1] }}
                      transition={{ repeat: Infinity, duration: 1 }}
                    />
                  ) : null}
                </AnimatePresence>
              </span>
              <span
                className={cn(
                  'text-[0.95rem]',
                  state === 'active' ? 'font-medium text-fg' : 'text-fg-2',
                )}
              >
                {stage}
              </span>
            </motion.li>
          );
        })}
      </ol>
      <div className="mt-8 h-1.5 w-full overflow-hidden rounded-full bg-surface-3">
        <motion.div
          className="bg-accent-gradient h-full rounded-full"
          animate={{ width: `${progress * 100}%` }}
          transition={{ type: 'spring', stiffness: 40, damping: 16 }}
        />
      </div>
    </div>
  );
}

function Orb({ complete }: { complete: boolean }) {
  return (
    <div className="relative grid size-40 place-items-center" aria-hidden>
      <motion.div
        className="bg-accent-gradient absolute inset-0 rounded-full opacity-30 blur-2xl"
        animate={{ scale: complete ? 1.25 : [1, 1.15, 1] }}
        transition={
          complete ? SPRING.gentle : { duration: 2.2, repeat: Infinity, ease: 'easeInOut' }
        }
      />
      {[0, 1, 2].map((i) => (
        <motion.div
          key={i}
          className="absolute rounded-full border border-accent/40"
          style={{ inset: i * 14 }}
          animate={{ rotate: i % 2 ? -360 : 360, scale: complete ? 0.9 : 1 }}
          transition={{ rotate: { duration: 6 + i * 2, repeat: Infinity, ease: 'linear' } }}
        >
          <span className="absolute -top-1 left-1/2 size-2 -translate-x-1/2 rounded-full bg-accent shadow-glow" />
        </motion.div>
      ))}
      <motion.div
        className="bg-accent-gradient relative size-14 rounded-full shadow-glow"
        animate={
          complete ? { scale: [1, 1.3, 1] } : { borderRadius: ['50%', '42% 58% 55% 45%', '50%'] }
        }
        transition={complete ? SPRING.bouncy : { duration: 3, repeat: Infinity }}
      />
    </div>
  );
}
