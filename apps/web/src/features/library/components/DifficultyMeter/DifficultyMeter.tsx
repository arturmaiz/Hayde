import { cn } from '@shared/utils/cn';

import { DIFFICULTY_LABEL } from '../../model/library.constants';

/** Three ascending bars, filled up to the exercise's difficulty. */
export function DifficultyMeter({ level, className }: { level: 1 | 2 | 3; className?: string }) {
  return (
    <span className={cn('inline-flex items-center gap-1.5', className)}>
      <span className="flex items-end gap-0.5" aria-hidden>
        {[1, 2, 3].map((bar) => (
          <span
            key={bar}
            className={cn(
              'w-1 rounded-full',
              bar <= level ? 'bg-[var(--act,var(--accent))]' : 'bg-border-strong',
            )}
            style={{ height: 4 + bar * 3 }}
          />
        ))}
      </span>
      <span className="text-xs text-muted">{DIFFICULTY_LABEL[level]}</span>
    </span>
  );
}
