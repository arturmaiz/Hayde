import type { CSSProperties, ReactNode } from 'react';
import { AnimatePresence, motion } from 'motion/react';

import { SPRING } from '@design/motion';
import { cn } from '@shared/utils/cn';

export interface OptionCardProps {
  title: string;
  description?: string;
  icon: ReactNode;
  selected: boolean;
  onSelect: () => void;
  /** 'radio' inside a radiogroup (single choice) or 'checkbox' (multi choice). */
  kind: 'radio' | 'checkbox';
  /** Theme-aware CSS color for the icon tile and selected border. */
  color?: string;
  badge?: string;
  className?: string;
}

/** Large tappable choice used across the onboarding steps. */
export function OptionCard({
  title,
  description,
  icon,
  selected,
  onSelect,
  kind,
  color = 'var(--accent)',
  badge,
  className,
}: OptionCardProps) {
  return (
    <motion.button
      type="button"
      role={kind}
      aria-checked={selected}
      onClick={onSelect}
      whileTap={{ scale: 0.97 }}
      transition={SPRING.snappy}
      style={{ '--opt': color } as CSSProperties}
      className={cn(
        'group relative flex w-full items-center gap-4 rounded-2xl border p-4 text-left transition-colors duration-200',
        'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent',
        selected
          ? 'border-[var(--opt)] bg-[color-mix(in_oklch,var(--opt)_10%,var(--surface-1))] shadow-1'
          : 'border-border bg-surface-1 hover:border-border-strong hover:bg-surface-2',
        className,
      )}
    >
      <span
        className={cn(
          'grid size-11 shrink-0 place-items-center rounded-xl transition-transform duration-300 group-hover:scale-105',
          'bg-[color-mix(in_oklch,var(--opt)_18%,transparent)] text-[var(--opt)]',
        )}
        aria-hidden
      >
        {icon}
      </span>
      <span className="min-w-0 flex-1">
        <span className="flex items-center gap-2">
          <span className="font-semibold text-fg">{title}</span>
          {badge && (
            <span className="rounded-full bg-accent/15 px-2 py-0.5 text-[11px] font-medium text-accent">
              {badge}
            </span>
          )}
        </span>
        {description && <span className="mt-0.5 block text-sm text-fg-2">{description}</span>}
      </span>
      <span
        aria-hidden
        className={cn(
          'grid size-6 shrink-0 place-items-center border-2 transition-colors duration-200',
          kind === 'radio' ? 'rounded-full' : 'rounded-md',
          selected ? 'border-[var(--opt)] bg-[var(--opt)]' : 'border-border-strong',
        )}
      >
        <AnimatePresence initial={false}>
          {selected && (
            <motion.svg
              key="check"
              viewBox="0 0 16 16"
              className="size-3.5 text-[var(--on-accent)]"
              initial={{ scale: 0.4, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.4, opacity: 0 }}
              transition={SPRING.bouncy}
            >
              <motion.path
                d="M3.5 8.5l3 3 6-7"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.4"
                strokeLinecap="round"
                strokeLinejoin="round"
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 0.22, delay: 0.04 }}
              />
            </motion.svg>
          )}
        </AnimatePresence>
      </span>
    </motion.button>
  );
}
