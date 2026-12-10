import type { ReactNode } from 'react';
import { motion } from 'motion/react';

import { cn } from '@shared/utils/cn';

export interface RingSpec {
  /** 0..1 (values > 1 overflow-glow) */
  value: number;
  color: string;
  label?: string;
}

export interface ProgressRingProps {
  rings: RingSpec[];
  size?: number;
  stroke?: number;
  gap?: number;
  children?: ReactNode;
  className?: string;
  label: string;
}

/** Concentric activity rings that fill on mount and on update. */
export function ProgressRing({
  rings,
  size = 160,
  stroke = 14,
  gap = 4,
  children,
  className,
  label,
}: ProgressRingProps) {
  const center = size / 2;
  return (
    <div
      className={cn('relative inline-grid place-items-center', className)}
      style={{ width: size, height: size }}
    >
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        role="img"
        aria-label={label}
        className="-rotate-90"
      >
        {rings.map((ring, i) => {
          const r = center - stroke / 2 - i * (stroke + gap);
          const circumference = 2 * Math.PI * r;
          const progress = Math.min(1, Math.max(0, ring.value));
          return (
            <g key={i}>
              <circle
                cx={center}
                cy={center}
                r={r}
                fill="none"
                stroke={ring.color}
                strokeOpacity={0.16}
                strokeWidth={stroke}
              />
              <motion.circle
                cx={center}
                cy={center}
                r={r}
                fill="none"
                stroke={ring.color}
                strokeWidth={stroke}
                strokeLinecap="round"
                strokeDasharray={circumference}
                initial={{ strokeDashoffset: circumference }}
                animate={{ strokeDashoffset: circumference * (1 - progress) }}
                transition={{ type: 'spring', stiffness: 60, damping: 18, delay: 0.15 + i * 0.12 }}
                style={
                  ring.value >= 1 ? { filter: `drop-shadow(0 0 6px ${ring.color})` } : undefined
                }
              />
            </g>
          );
        })}
      </svg>
      {children && (
        <div className="absolute inset-0 grid place-items-center text-center">{children}</div>
      )}
    </div>
  );
}
