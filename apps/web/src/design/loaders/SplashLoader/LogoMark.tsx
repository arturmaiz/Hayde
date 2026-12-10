import { motion } from 'motion/react';

import { cn } from '@shared/utils/cn';

/** The Hayde "H" mark. `animated` draws it in stroke by stroke. */
export function LogoMark({
  className,
  animated = false,
}: {
  className?: string;
  animated?: boolean;
}) {
  const draw = (delay: number) =>
    animated
      ? {
          initial: { pathLength: 0, opacity: 0 },
          animate: { pathLength: 1, opacity: 1 },
          transition: { duration: 0.7, delay, ease: [0.05, 0.7, 0.1, 1] as const },
        }
      : {};
  return (
    <svg viewBox="0 0 512 512" className={cn('size-10', className)} aria-hidden>
      <defs>
        <linearGradient id="logo-g" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="512" y2="512">
          <stop offset="0" stopColor="var(--accent)" />
          <stop offset="1" stopColor="var(--accent-2)" />
        </linearGradient>
      </defs>
      <motion.path
        d="M152 128v256"
        stroke="url(#logo-g)"
        strokeWidth="56"
        strokeLinecap="round"
        fill="none"
        {...draw(0)}
      />
      <motion.path
        d="M360 128v256"
        stroke="url(#logo-g)"
        strokeWidth="56"
        strokeLinecap="round"
        fill="none"
        {...draw(0.15)}
      />
      <motion.path
        d="M152 256h208"
        stroke="url(#logo-g)"
        strokeWidth="56"
        strokeLinecap="round"
        fill="none"
        {...draw(0.35)}
      />
      <motion.circle
        cx="256"
        cy="256"
        r="30"
        fill="var(--bg)"
        stroke="url(#logo-g)"
        strokeWidth="20"
        {...(animated
          ? {
              initial: { scale: 0 },
              animate: { scale: 1 },
              transition: { type: 'spring', stiffness: 400, damping: 14, delay: 0.75 },
            }
          : {})}
      />
    </svg>
  );
}
