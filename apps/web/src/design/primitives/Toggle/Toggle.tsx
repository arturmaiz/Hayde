import { useId } from 'react';
import { motion } from 'motion/react';

import { cn } from '@shared/utils/cn';

import { SPRING } from '../../motion/springs';

export interface ToggleProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label: string;
  description?: string;
  disabled?: boolean;
  className?: string;
}

/** Switch with a spring knob that stretches while moving. */
export function Toggle({
  checked,
  onChange,
  label,
  description,
  disabled,
  className,
}: ToggleProps) {
  const id = useId();
  return (
    <div className={cn('flex items-center justify-between gap-4', className)}>
      <label htmlFor={id} className="min-w-0 flex-1 cursor-pointer">
        <span className="block font-medium text-fg">{label}</span>
        {description && <span className="mt-0.5 block text-sm text-muted">{description}</span>}
      </label>
      <button
        id={id}
        type="button"
        role="switch"
        aria-checked={checked}
        disabled={disabled}
        onClick={() => onChange(!checked)}
        className={cn(
          'relative inline-flex h-8 w-[52px] shrink-0 items-center rounded-full p-1 transition-colors duration-300',
          checked ? 'bg-accent' : 'bg-surface-3',
          disabled && 'opacity-40',
        )}
      >
        <motion.span
          layout
          transition={SPRING.snappy}
          whileTap={{ width: 30 }}
          className={cn(
            'block h-6 w-6 rounded-full bg-white shadow-2',
            checked ? 'ml-auto' : 'ml-0',
          )}
        />
      </button>
    </div>
  );
}
