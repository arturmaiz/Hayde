import type { ReactNode } from 'react';

import { cn } from '@shared/utils/cn';

export interface BadgeProps {
  children: ReactNode;
  tone?: 'neutral' | 'accent' | 'success' | 'warning' | 'danger' | 'premium';
  color?: string;
  icon?: ReactNode;
  className?: string;
}

const TONES = {
  neutral: 'bg-surface-2 text-fg-2',
  accent: 'bg-accent/15 text-accent',
  success: 'bg-success/15 text-success',
  warning: 'bg-warning/15 text-warning',
  danger: 'bg-danger/15 text-danger',
  premium:
    'bg-[linear-gradient(120deg,oklch(0.85_0.13_85/0.22),oklch(0.75_0.15_320/0.22))] text-fg',
};

export function Badge({ children, tone = 'neutral', color, icon, className }: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex h-6 items-center gap-1 rounded-full px-2.5 text-xs font-semibold',
        !color && TONES[tone],
        className,
      )}
      style={
        color ? { color, background: `color-mix(in oklch, ${color} 16%, transparent)` } : undefined
      }
    >
      {icon}
      {children}
    </span>
  );
}
