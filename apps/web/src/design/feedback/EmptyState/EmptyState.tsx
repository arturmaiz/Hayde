import type { ReactNode } from 'react';
import { motion } from 'motion/react';

import { cn } from '@shared/utils/cn';

import { fadeUp, staggerContainer } from '../../motion/variants';

export interface EmptyStateProps {
  title: string;
  description?: string;
  action?: ReactNode;
  illustration?: 'calendar' | 'chart' | 'search' | 'dumbbell';
  className?: string;
}

/** Friendly empty state with a code-drawn illustration and a clear next action. */
export function EmptyState({
  title,
  description,
  action,
  illustration = 'chart',
  className,
}: EmptyStateProps) {
  return (
    <motion.div
      variants={staggerContainer(0.08)}
      initial="hidden"
      animate="show"
      className={cn('flex flex-col items-center px-6 py-12 text-center', className)}
    >
      <motion.div variants={fadeUp}>
        <Illustration kind={illustration} />
      </motion.div>
      <motion.h3 variants={fadeUp} className="mt-6 text-heading font-semibold">
        {title}
      </motion.h3>
      {description && (
        <motion.p variants={fadeUp} className="mt-2 max-w-sm text-fg-2">
          {description}
        </motion.p>
      )}
      {action && (
        <motion.div variants={fadeUp} className="mt-6">
          {action}
        </motion.div>
      )}
    </motion.div>
  );
}

function Illustration({ kind }: { kind: NonNullable<EmptyStateProps['illustration']> }) {
  const stroke = 'var(--accent)';
  return (
    <div className="relative grid size-28 place-items-center">
      <motion.div
        className="absolute inset-0 rounded-full bg-accent/10 blur-xl"
        animate={{ scale: [1, 1.12, 1] }}
        transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
      />
      <svg viewBox="0 0 96 96" className="relative size-24" fill="none" aria-hidden>
        <rect
          x="8"
          y="8"
          width="80"
          height="80"
          rx="24"
          fill="var(--surface-2)"
          stroke="var(--border-strong)"
        />
        {kind === 'chart' && (
          <motion.path
            d="M22 64l14-14 12 8 22-24"
            stroke={stroke}
            strokeWidth="5"
            strokeLinecap="round"
            strokeLinejoin="round"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 1.1, delay: 0.3, ease: [0.05, 0.7, 0.1, 1] }}
          />
        )}
        {kind === 'calendar' && (
          <>
            <rect
              x="24"
              y="28"
              width="48"
              height="42"
              rx="8"
              stroke="var(--muted)"
              strokeWidth="3"
            />
            <path d="M24 40h48" stroke="var(--muted)" strokeWidth="3" />
            <motion.circle
              cx="48"
              cy="55"
              r="6"
              fill={stroke}
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: 'spring', delay: 0.4 }}
            />
          </>
        )}
        {kind === 'search' && (
          <>
            <motion.circle
              cx="44"
              cy="44"
              r="14"
              stroke={stroke}
              strokeWidth="5"
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 0.8 }}
            />
            <path d="M55 55l12 12" stroke={stroke} strokeWidth="5" strokeLinecap="round" />
          </>
        )}
        {kind === 'dumbbell' && (
          <motion.g
            animate={{ rotate: [0, -8, 8, 0] }}
            transition={{ duration: 2.4, repeat: Infinity }}
            style={{ originX: '48px', originY: '48px' }}
          >
            <rect x="20" y="36" width="10" height="24" rx="3" fill={stroke} />
            <rect x="66" y="36" width="10" height="24" rx="3" fill={stroke} />
            <rect x="30" y="45" width="36" height="6" rx="3" fill="var(--muted)" />
          </motion.g>
        )}
      </svg>
    </div>
  );
}
