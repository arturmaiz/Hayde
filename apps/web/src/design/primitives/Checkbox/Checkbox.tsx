import { type ReactNode, useId } from 'react';
import { motion } from 'motion/react';

import { cn } from '@shared/utils/cn';

import { SPRING } from '../../motion/springs';

export interface CheckboxProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label: ReactNode;
  description?: ReactNode;
  className?: string;
}

/** Large, card-like checkbox with an SVG path-draw check. */
export function Checkbox({ checked, onChange, label, description, className }: CheckboxProps) {
  const id = useId();
  return (
    <label
      htmlFor={id}
      className={cn(
        'flex min-h-14 cursor-pointer items-start gap-3 rounded-lg border p-4 transition-colors',
        'has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-accent',
        checked ? 'border-accent/60 bg-accent/8' : 'border-border hover:bg-surface-2',
        className,
      )}
    >
      <motion.span
        animate={{ scale: checked ? [1, 0.85, 1.08, 1] : 1 }}
        transition={SPRING.bouncy}
        className={cn(
          'mt-0.5 grid size-6 shrink-0 place-items-center rounded-md border-2 transition-colors',
          checked ? 'border-accent bg-accent text-on-accent' : 'border-border-strong',
        )}
      >
        <input
          id={id}
          type="checkbox"
          className="sr-only"
          checked={checked}
          onChange={(e) => onChange(e.target.checked)}
        />
        <svg viewBox="0 0 16 16" className="size-4" aria-hidden>
          <motion.path
            d="M3.5 8.5l3 3 6-7"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
            initial={false}
            animate={{ pathLength: checked ? 1 : 0, opacity: checked ? 1 : 0 }}
            transition={{ duration: 0.25 }}
          />
        </svg>
      </motion.span>
      <span className="min-w-0">
        <span className="block font-medium text-fg">{label}</span>
        {description && <span className="mt-0.5 block text-sm text-muted">{description}</span>}
      </span>
    </label>
  );
}
