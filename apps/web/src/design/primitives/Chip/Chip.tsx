import type { ReactNode } from 'react';
import { AnimatePresence, motion } from 'motion/react';

import { cn } from '@shared/utils/cn';

import { SPRING } from '../../motion/springs';

export interface ChipProps {
  selected?: boolean;
  onToggle?: (selected: boolean) => void;
  icon?: ReactNode;
  children: ReactNode;
  /** Accent color for the selected state (CSS color, e.g. var(--act-yoga)). */
  color?: string;
  disabled?: boolean;
  className?: string;
}

/** Selectable chip with a "pop" on select and an animated check. */
export function Chip({
  selected = false,
  onToggle,
  icon,
  children,
  color,
  disabled,
  className,
}: ChipProps) {
  return (
    <motion.button
      type="button"
      role="checkbox"
      aria-checked={selected}
      disabled={disabled}
      onClick={() => onToggle?.(!selected)}
      whileTap={{ scale: 0.94 }}
      animate={selected ? { scale: [1, 1.06, 1] } : { scale: 1 }}
      transition={SPRING.bouncy}
      style={selected && color ? ({ '--chip': color } as React.CSSProperties) : undefined}
      className={cn(
        'inline-flex min-h-11 items-center gap-2 rounded-full border px-4 text-sm font-medium transition-colors',
        selected
          ? color
            ? 'border-[var(--chip)] bg-[color-mix(in_oklch,var(--chip)_16%,transparent)] text-fg'
            : 'border-accent bg-accent/15 text-fg'
          : 'border-border-strong text-fg-2 hover:bg-surface-2',
        disabled && 'opacity-40',
        className,
      )}
    >
      {icon}
      {children}
      <AnimatePresence initial={false}>
        {selected && (
          <motion.svg
            key="check"
            viewBox="0 0 16 16"
            className="size-4"
            initial={{ width: 0, opacity: 0 }}
            animate={{ width: 16, opacity: 1 }}
            exit={{ width: 0, opacity: 0 }}
            aria-hidden
          >
            <motion.path
              d="M3.5 8.5l3 3 6-7"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 0.25, delay: 0.05 }}
            />
          </motion.svg>
        )}
      </AnimatePresence>
    </motion.button>
  );
}
