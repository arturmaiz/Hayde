import { motion } from 'motion/react';

import { cn } from '@shared/utils/cn';

import { SPRING } from '../../motion/springs';

export interface StepperProps {
  steps: number;
  current: number;
  className?: string;
  label?: string;
}

/** Segmented progress indicator: the active segment stretches and fills. */
export function Stepper({ steps, current, className, label = 'Progress' }: StepperProps) {
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={1}
      aria-valuemax={steps}
      aria-valuenow={current + 1}
      className={cn('flex items-center gap-1.5', className)}
    >
      {Array.from({ length: steps }, (_, i) => (
        <motion.div
          key={i}
          layout
          transition={SPRING.layout}
          className="relative h-1.5 overflow-hidden rounded-full bg-surface-3"
          style={{ flexGrow: i === current ? 3 : 1 }}
        >
          <motion.div
            className="bg-accent-gradient absolute inset-y-0 left-0 rounded-full"
            initial={false}
            animate={{ width: i < current ? '100%' : i === current ? '55%' : '0%' }}
            transition={SPRING.gentle}
          />
        </motion.div>
      ))}
    </div>
  );
}
