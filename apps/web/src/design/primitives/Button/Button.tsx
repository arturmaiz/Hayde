import { forwardRef, type ReactNode, useRef } from 'react';
import {
  AnimatePresence,
  type HTMLMotionProps,
  motion,
  useMotionValue,
  useSpring,
} from 'motion/react';

import { cn } from '@shared/utils/cn';

import { SPRING } from '../../motion/springs';
import { useReducedMotionPref } from '../../motion/useReducedMotionPref';
import {
  BUTTON_BASE,
  BUTTON_SIZES,
  BUTTON_VARIANTS,
  type ButtonSize,
  type ButtonVariant,
} from './Button.variants';

export interface ButtonProps extends Omit<HTMLMotionProps<'button'>, 'children'> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  /** Morphs the label into a spinner. */
  loading?: boolean;
  /** Morphs the label into a check mark (e.g. after saving). */
  success?: boolean;
  leftIcon?: ReactNode;
  rightIcon?: ReactNode;
  fullWidth?: boolean;
  /** Desktop: button gently follows the cursor. */
  magnetic?: boolean;
  children?: ReactNode;
}

const labelMotion = {
  initial: { opacity: 0, y: 10, filter: 'blur(4px)' },
  animate: { opacity: 1, y: 0, filter: 'blur(0px)' },
  exit: { opacity: 0, y: -10, filter: 'blur(4px)' },
  transition: { duration: 0.2 },
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  {
    variant = 'primary',
    size = 'md',
    loading = false,
    success = false,
    leftIcon,
    rightIcon,
    fullWidth,
    magnetic,
    className,
    children,
    disabled,
    onPointerMove,
    onPointerLeave,
    ...rest
  },
  ref,
) {
  const reduce = useReducedMotionPref();
  const localRef = useRef<HTMLButtonElement | null>(null);
  const mx = useSpring(useMotionValue(0), SPRING.gentle);
  const my = useSpring(useMotionValue(0), SPRING.gentle);
  const state = loading ? 'loading' : success ? 'success' : 'idle';

  return (
    <motion.button
      ref={(node) => {
        localRef.current = node;
        if (typeof ref === 'function') ref(node);
        else if (ref) ref.current = node;
      }}
      type="button"
      whileTap={reduce ? undefined : { scale: 0.97 }}
      transition={SPRING.snappy}
      style={magnetic && !reduce ? { x: mx, y: my } : undefined}
      onPointerMove={(e) => {
        onPointerMove?.(e);
        if (!magnetic || reduce || e.pointerType !== 'mouse' || !localRef.current) return;
        const r = localRef.current.getBoundingClientRect();
        mx.set((e.clientX - (r.left + r.width / 2)) * 0.18);
        my.set((e.clientY - (r.top + r.height / 2)) * 0.25);
      }}
      onPointerLeave={(e) => {
        onPointerLeave?.(e);
        mx.set(0);
        my.set(0);
      }}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={cn(
        BUTTON_BASE,
        BUTTON_VARIANTS[variant],
        BUTTON_SIZES[size],
        fullWidth && 'w-full',
        className,
      )}
      {...rest}
    >
      <AnimatePresence mode="popLayout" initial={false}>
        {state === 'idle' && (
          <motion.span key="idle" className="inline-flex items-center gap-2" {...labelMotion}>
            {leftIcon}
            {children}
            {rightIcon}
          </motion.span>
        )}
        {state === 'loading' && (
          <motion.span key="loading" className="inline-flex items-center" {...labelMotion}>
            <Spinner />
            <span className="sr-only">Loading</span>
          </motion.span>
        )}
        {state === 'success' && (
          <motion.span key="success" className="inline-flex items-center" {...labelMotion}>
            <SuccessCheck />
            <span className="sr-only">Done</span>
          </motion.span>
        )}
      </AnimatePresence>
    </motion.button>
  );
});

function Spinner() {
  return (
    <svg className="size-5 animate-spin" viewBox="0 0 24 24" fill="none" aria-hidden>
      <circle cx="12" cy="12" r="9" stroke="currentColor" strokeOpacity="0.25" strokeWidth="3" />
      <path d="M21 12a9 9 0 0 0-9-9" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}

function SuccessCheck() {
  return (
    <svg className="size-5" viewBox="0 0 24 24" fill="none" aria-hidden>
      <motion.path
        d="M5 12.5l4.5 4.5L19 7.5"
        stroke="currentColor"
        strokeWidth="2.6"
        strokeLinecap="round"
        strokeLinejoin="round"
        initial={{ pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: 0.35, ease: [0.05, 0.7, 0.1, 1] }}
      />
    </svg>
  );
}
