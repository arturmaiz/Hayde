import { useEffect, useRef } from 'react';
import { animate, useInView, useMotionValue, useTransform } from 'motion/react';
import { motion } from 'motion/react';

import { cn } from '@shared/utils/cn';

import { useReducedMotionPref } from '../../motion/useReducedMotionPref';

export interface NumberTickerProps {
  value: number;
  decimals?: number;
  className?: string;
  /** Formats the animated number (default: locale string). */
  format?: (n: number) => string;
}

/** Counts up to `value` when scrolled into view, and tweens on every change. */
export function NumberTicker({ value, decimals = 0, className, format }: NumberTickerProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: '-10% 0px' });
  const reduce = useReducedMotionPref();
  const mv = useMotionValue(reduce ? value : 0);
  const text = useTransform(mv, (n) =>
    format
      ? format(n)
      : n.toLocaleString('en', {
          minimumFractionDigits: decimals,
          maximumFractionDigits: decimals,
        }),
  );

  useEffect(() => {
    if (!inView) return;
    if (reduce) {
      mv.set(value);
      return;
    }
    const controls = animate(mv, value, {
      type: 'spring',
      stiffness: 70,
      damping: 20,
      restDelta: 0.01,
    });
    return () => controls.stop();
  }, [inView, value, reduce, mv]);

  return (
    <span className={cn('tabular', className)}>
      <motion.span ref={ref} aria-hidden>
        {text}
      </motion.span>
      <span className="sr-only">{format ? format(value) : value.toFixed(decimals)}</span>
    </span>
  );
}
