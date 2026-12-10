import { forwardRef, type ReactNode } from 'react';
import { type HTMLMotionProps, motion } from 'motion/react';

import { cn } from '@shared/utils/cn';

import { SPRING } from '../../motion/springs';

export interface IconButtonProps extends Omit<HTMLMotionProps<'button'>, 'children'> {
  /** Required accessible name. */
  label: string;
  icon: ReactNode;
  variant?: 'ghost' | 'surface' | 'accent';
  size?: 'sm' | 'md' | 'lg';
}

const SIZES = { sm: 'size-9 rounded-md', md: 'size-11 rounded-lg', lg: 'size-14 rounded-xl' };
const VARIANTS = {
  ghost: 'text-fg-2 hover:bg-surface-2 hover:text-fg',
  surface: 'bg-surface-2 text-fg hover:bg-surface-3 shadow-1',
  accent: 'bg-accent-gradient text-on-accent shadow-glow',
};

export const IconButton = forwardRef<HTMLButtonElement, IconButtonProps>(function IconButton(
  { label, icon, variant = 'ghost', size = 'md', className, ...rest },
  ref,
) {
  return (
    <motion.button
      ref={ref}
      type="button"
      aria-label={label}
      title={label}
      whileTap={{ scale: 0.9 }}
      transition={SPRING.bouncy}
      className={cn(
        'inline-flex shrink-0 items-center justify-center transition-colors disabled:opacity-40',
        SIZES[size],
        VARIANTS[variant],
        className,
      )}
      {...rest}
    >
      {icon}
    </motion.button>
  );
});
