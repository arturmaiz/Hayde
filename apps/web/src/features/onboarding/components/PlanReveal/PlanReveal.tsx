import { ArrowRight, Check, ShieldCheck } from 'lucide-react';
import { motion, type Variants } from 'motion/react';

import { DURATION, EASE, SPRING, staggerContainer } from '@design/motion';
import { Button } from '@design/primitives';
import { ACTIVITY_META } from '@design/tokens';
import { getExercise } from '@hayde/domain';
import type { StoredPlan } from '@shared/api';
import { WEEKDAY_SHORT } from '@shared/utils/date';

const card: Variants = {
  hidden: { opacity: 0, y: 28, scale: 0.94, rotateX: -18 },
  show: { opacity: 1, y: 0, scale: 1, rotateX: 0, transition: SPRING.gentle },
};

const rise: Variants = {
  hidden: { opacity: 0, y: 12 },
  show: { opacity: 1, y: 0, transition: { duration: DURATION.slow, ease: EASE.emphasized } },
};

export interface PlanRevealProps {
  stored: StoredPlan;
  onContinue: () => void;
}

/** The moment the plan appears: the week assembles card by card. */
export function PlanReveal({ stored, onContinue }: PlanRevealProps) {
  const { plan } = stored;
  const byDay = new Map(plan.sessions.map((s) => [s.day, s]));
  const swaps = plan.substitutions.slice(0, 3);

  return (
    <motion.div
      variants={staggerContainer(0.06, 0.1)}
      initial="hidden"
      animate="show"
      className="mx-auto w-full max-w-3xl px-5 pt-10 pb-32 sm:pt-16"
    >
      <motion.div variants={rise} className="flex items-center gap-3">
        <motion.span
          className="bg-accent-gradient grid size-10 place-items-center rounded-full text-on-accent shadow-glow"
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ ...SPRING.bouncy, delay: 0.05 }}
        >
          <Check className="size-5" strokeWidth={3} aria-hidden />
        </motion.span>
        <span className="text-sm font-medium text-accent">Your plan is ready</span>
      </motion.div>

      <motion.h1 variants={rise} className="mt-5 text-display font-semibold text-fg">
        {plan.title}
      </motion.h1>
      <motion.p variants={rise} className="mt-3 max-w-2xl text-fg-2">
        {plan.summary}
      </motion.p>

      <motion.ol
        variants={staggerContainer(0.07, 0.15)}
        className="mt-10 grid gap-3 [perspective:900px] sm:grid-cols-2 lg:grid-cols-4"
        aria-label="Your week"
      >
        {WEEKDAY_SHORT.map((label, day) => {
          const session = byDay.get(day);
          if (!session) {
            return (
              <motion.li
                key={label}
                variants={card}
                className="flex items-center justify-between rounded-2xl border border-dashed border-border px-4 py-3 text-sm text-muted"
              >
                <span className="font-medium">{label}</span>
                <span>Rest</span>
              </motion.li>
            );
          }
          const meta = ACTIVITY_META[session.activity];
          return (
            <motion.li
              key={label}
              variants={card}
              className="relative overflow-hidden rounded-2xl border border-border bg-surface-1 p-4 shadow-1"
              style={{ '--act': meta.cssVar } as React.CSSProperties}
            >
              <span aria-hidden className="absolute inset-x-0 top-0 h-1 bg-[var(--act)]" />
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-fg-2">{label}</span>
                <span className="font-medium text-[var(--act)]">{meta.label}</span>
              </div>
              <p className="mt-2 font-semibold text-fg">{session.title}</p>
              <p className="mt-0.5 line-clamp-2 text-sm text-fg-2">{session.focus}</p>
              <p className="mt-3 text-xs text-muted tabular-nums">
                {session.estimatedMinutes} min · {session.main.length} exercises
              </p>
            </motion.li>
          );
        })}
      </motion.ol>

      {(swaps.length > 0 || plan.safetyNotes.length > 0) && (
        <motion.section
          variants={rise}
          className="mt-8 rounded-2xl border border-accent/30 bg-accent/5 p-5"
          aria-labelledby="protect-heading"
        >
          <h2 id="protect-heading" className="flex items-center gap-2 font-semibold text-fg">
            <ShieldCheck className="size-5 text-accent" aria-hidden />
            Built around your body
          </h2>
          <ul className="mt-3 space-y-2 text-sm text-fg-2">
            {swaps.map((s) => (
              <li key={`${s.from}-${s.to}`}>
                <span className="font-medium text-fg">{getExercise(s.to)?.name ?? s.to}</span>{' '}
                instead of {getExercise(s.from)?.name ?? s.from}: {s.reason.toLowerCase()}
              </li>
            ))}
            {plan.safetyNotes.slice(0, 3).map((note) => (
              <li key={note}>{note}</li>
            ))}
          </ul>
        </motion.section>
      )}

      <motion.div
        variants={rise}
        className="pb-safe glass fixed inset-x-0 bottom-0 border-t border-border"
      >
        <div className="mx-auto max-w-3xl px-5 py-4">
          <Button
            size="lg"
            fullWidth
            magnetic
            rightIcon={<ArrowRight className="size-4" />}
            onClick={onContinue}
          >
            Start training
          </Button>
        </div>
      </motion.div>
    </motion.div>
  );
}
