import { Link } from 'react-router';
import { ChevronRight } from 'lucide-react';

import { ACTIVITY_META } from '@design/tokens';
import { type Exercise, getExercise } from '@hayde/domain';
import { PoseThumbnail } from '@modules/exercise-player';

/** Easier and harder versions of the same movement. */
export function VariationLinks({ exercise }: { exercise: Exercise }) {
  const items = [
    {
      label: 'Easier',
      target: exercise.regressionId ? getExercise(exercise.regressionId) : undefined,
    },
    {
      label: 'Harder',
      target: exercise.progressionId ? getExercise(exercise.progressionId) : undefined,
    },
  ].filter((i): i is { label: string; target: Exercise } => Boolean(i.target));
  if (items.length === 0) return null;

  return (
    <section aria-labelledby="variations">
      <h2 id="variations" className="text-heading font-semibold text-fg">
        Variations
      </h2>
      <ul className="mt-3 grid gap-2 sm:grid-cols-2">
        {items.map(({ label, target }) => (
          <li key={target.id}>
            <Link
              to={`/library/${target.id}`}
              className="flex items-center gap-3 rounded-xl border border-border bg-surface-1 p-2 pr-3 transition-colors hover:bg-surface-2"
              style={{ '--act': ACTIVITY_META[target.activity].cssVar } as React.CSSProperties}
            >
              <span className="size-14 shrink-0 rounded-lg bg-surface-2 p-1">
                <PoseThumbnail
                  animation={target.animation}
                  primaryMuscles={target.primaryMuscles}
                  color="var(--act)"
                />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-xs font-medium text-muted">{label}</span>
                <span className="block truncate font-semibold text-fg">{target.name}</span>
              </span>
              <ChevronRight className="size-4 text-muted" aria-hidden />
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
