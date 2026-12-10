import { RotateCcw, TriangleAlert } from 'lucide-react';
import { motion } from 'motion/react';

import { cn } from '@shared/utils/cn';

import { Button } from '../../primitives/Button';

export interface ErrorStateProps {
  title?: string;
  description?: string;
  onRetry?: () => void;
  className?: string;
}

export function ErrorState({
  title = 'Something went wrong',
  description = 'We couldn’t load this right now. Your data is safe — please try again.',
  onRetry,
  className,
}: ErrorStateProps) {
  return (
    <motion.div
      role="alert"
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className={cn(
        'flex flex-col items-center rounded-xl border border-danger/25 bg-danger/5 px-6 py-10 text-center',
        className,
      )}
    >
      <motion.div
        initial={{ rotate: -12, scale: 0.6 }}
        animate={{ rotate: 0, scale: 1 }}
        transition={{ type: 'spring', stiffness: 300, damping: 12 }}
        className="grid size-12 place-items-center rounded-full bg-danger/15 text-danger"
      >
        <TriangleAlert className="size-6" aria-hidden />
      </motion.div>
      <h3 className="mt-4 text-heading font-semibold">{title}</h3>
      <p className="mt-1.5 max-w-sm text-fg-2">{description}</p>
      {onRetry && (
        <Button
          variant="secondary"
          className="mt-5"
          leftIcon={<RotateCcw className="size-4" />}
          onClick={onRetry}
        >
          Try again
        </Button>
      )}
    </motion.div>
  );
}
