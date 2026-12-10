import { motion } from 'motion/react';

import { cn } from '@shared/utils/cn';

import { passwordStrength } from '../../model/passwordStrength';

const COLORS = [
  'var(--danger)',
  'var(--danger)',
  'var(--warning)',
  'var(--accent-2)',
  'var(--success)',
];

export function PasswordStrength({ password }: { password: string }) {
  const { score, label } = passwordStrength(password);
  if (!password) return null;
  return (
    <div className="mt-2 px-1" aria-live="polite">
      <div className="flex gap-1.5">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="h-1 flex-1 overflow-hidden rounded-full bg-surface-3">
            <motion.div
              className="h-full rounded-full"
              initial={false}
              animate={{ width: score >= i ? '100%' : '0%', backgroundColor: COLORS[score] }}
              transition={{ type: 'spring', stiffness: 300, damping: 30, delay: i * 0.04 }}
            />
          </div>
        ))}
      </div>
      <p className={cn('mt-1.5 text-xs', score >= 3 ? 'text-success' : 'text-muted')}>
        Password strength: {label}
      </p>
    </div>
  );
}
