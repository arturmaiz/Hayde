import { forwardRef, type InputHTMLAttributes, type ReactNode, useId, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';

import { cn } from '@shared/utils/cn';

export interface TextFieldProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'size'> {
  label: string;
  error?: string;
  hint?: string;
  /** Shows an animated success tick (e.g. field validated). */
  valid?: boolean;
  trailing?: ReactNode;
}

/** Floating-label input with shake-on-error and a success tick. */
export const TextField = forwardRef<HTMLInputElement, TextFieldProps>(function TextField(
  {
    label,
    error,
    hint,
    valid,
    trailing,
    className,
    id: idProp,
    onFocus,
    onBlur,
    value,
    defaultValue,
    ...rest
  },
  ref,
) {
  const autoId = useId();
  const id = idProp ?? autoId;
  const [focused, setFocused] = useState(false);
  const [filled, setFilled] = useState(Boolean(value ?? defaultValue));
  const floated = focused || filled || Boolean(value);
  const describedBy = error ? `${id}-error` : hint ? `${id}-hint` : undefined;

  return (
    <div className={cn('w-full', className)}>
      <div
        key={error ?? 'ok'}
        className={cn(
          'relative rounded-lg border bg-surface-1 transition-[border-color,box-shadow] duration-200',
          error
            ? 'animate-shake border-danger'
            : focused
              ? 'border-accent shadow-[0_0_0_4px_color-mix(in_oklch,var(--accent)_18%,transparent)]'
              : 'border-border-strong',
        )}
      >
        <motion.label
          htmlFor={id}
          initial={false}
          animate={floated ? { y: -10, scale: 0.78 } : { y: 0, scale: 1 }}
          transition={{ type: 'spring', stiffness: 500, damping: 36 }}
          className={cn(
            'pointer-events-none absolute top-4 left-4 origin-left text-[0.95rem]',
            error ? 'text-danger' : focused ? 'text-accent' : 'text-muted',
          )}
        >
          {label}
        </motion.label>
        <input
          ref={ref}
          id={id}
          value={value}
          defaultValue={defaultValue}
          aria-invalid={Boolean(error) || undefined}
          aria-describedby={describedBy}
          onFocus={(e) => {
            setFocused(true);
            onFocus?.(e);
          }}
          onBlur={(e) => {
            setFocused(false);
            setFilled(e.target.value.length > 0);
            onBlur?.(e);
          }}
          onInput={(e) => setFilled((e.target as HTMLInputElement).value.length > 0)}
          className="h-14 w-full rounded-lg bg-transparent px-4 pt-5 pb-1 text-fg outline-none placeholder:text-transparent focus-visible:outline-none"
          {...rest}
        />
        <div className="absolute top-1/2 right-3 flex -translate-y-1/2 items-center gap-2">
          {trailing}
          <AnimatePresence>
            {valid && !error && (
              <motion.svg
                viewBox="0 0 20 20"
                className="size-5 text-success"
                initial={{ scale: 0.4, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.4, opacity: 0 }}
                aria-hidden
              >
                <motion.path
                  d="M4.5 10.5l3.5 3.5 7.5-8"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                />
              </motion.svg>
            )}
          </AnimatePresence>
        </div>
      </div>
      <AnimatePresence mode="wait" initial={false}>
        {error ? (
          <motion.p
            key="error"
            id={`${id}-error`}
            role="alert"
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="mt-1.5 px-1 text-sm text-danger"
          >
            {error}
          </motion.p>
        ) : hint ? (
          <motion.p key="hint" id={`${id}-hint`} className="mt-1.5 px-1 text-sm text-muted">
            {hint}
          </motion.p>
        ) : null}
      </AnimatePresence>
    </div>
  );
});
