import { forwardRef } from 'react';
import { type HTMLMotionProps, motion, useMotionTemplate, useMotionValue } from 'motion/react';

import { cn } from '@shared/utils/cn';

import { SPRING } from '../../motion/springs';
import { useReducedMotionPref } from '../../motion/useReducedMotionPref';

export interface CardProps extends HTMLMotionProps<'div'> {
  /** Hover lift + press feedback + cursor spotlight. */
  interactive?: boolean;
  padding?: 'none' | 'sm' | 'md' | 'lg';
  tone?: 'default' | 'raised' | 'accent';
}

const PADDING = { none: '', sm: 'p-3', md: 'p-5', lg: 'p-6 sm:p-7' };
const TONE = {
  default: 'bg-surface-1 border border-border shadow-1',
  raised: 'bg-surface-2 border border-border shadow-2',
  accent: 'bg-surface-1 border border-accent/30 shadow-glow',
};

export const Card = forwardRef<HTMLDivElement, CardProps>(function Card(
  { interactive, padding = 'md', tone = 'default', className, children, onPointerMove, ...rest },
  ref,
) {
  const reduce = useReducedMotionPref();
  const x = useMotionValue(-200);
  const y = useMotionValue(-200);
  const spotlight = useMotionTemplate`radial-gradient(320px circle at ${x}px ${y}px, color-mix(in oklch, var(--accent) 9%, transparent), transparent 70%)`;

  return (
    <motion.div
      ref={ref}
      whileHover={interactive && !reduce ? { y: -3 } : undefined}
      whileTap={interactive && !reduce ? { scale: 0.985 } : undefined}
      transition={SPRING.gentle}
      onPointerMove={(e) => {
        onPointerMove?.(e);
        if (!interactive) return;
        const r = e.currentTarget.getBoundingClientRect();
        x.set(e.clientX - r.left);
        y.set(e.clientY - r.top);
      }}
      className={cn(
        'relative overflow-hidden rounded-xl',
        TONE[tone],
        PADDING[padding],
        interactive && 'cursor-pointer transition-shadow hover:shadow-2',
        className,
      )}
      {...rest}
    >
      {interactive && (
        <motion.div
          aria-hidden
          className="pointer-events-none absolute inset-0 z-0"
          style={{ background: spotlight }}
        />
      )}
      <div className="relative z-[1]">{children as React.ReactNode}</div>
    </motion.div>
  );
});
