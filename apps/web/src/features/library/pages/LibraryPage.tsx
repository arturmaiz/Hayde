import { useDeferredValue, useMemo } from 'react';
import { useLocation } from 'react-router';
import { AnimatePresence, motion } from 'motion/react';

import { EmptyState } from '@design/feedback';
import { SPRING } from '@design/motion';
import { Button } from '@design/primitives';
import { EXERCISES } from '@hayde/domain';
import { pluralize } from '@shared/utils';

import { ExerciseCard } from '../components/ExerciseCard';
import { LibraryFilterBar } from '../components/LibraryFilterBar';
import { useExerciseSafety } from '../hooks/useExerciseSafety';
import { useLibraryFilters } from '../hooks/useLibraryFilters';
import { filterExercises } from '../utils/library.utils';

export default function LibraryPage() {
  const { search } = useLocation();
  const { filters, update, reset, isFiltered } = useLibraryFilters();
  const safety = useExerciseSafety();
  const deferred = useDeferredValue(filters);

  const results = useMemo(
    () => filterExercises(EXERCISES, deferred, safety.assess),
    [deferred, safety],
  );

  return (
    <div className="space-y-6 pb-4">
      <header>
        <h1 className="text-title font-semibold text-fg">Library</h1>
        <p className="mt-1 text-fg-2">
          {EXERCISES.length} exercises, each with a 3D demo you can rotate and slow down.
        </p>
      </header>

      <LibraryFilterBar
        filters={filters}
        onChange={update}
        canFilterSafety={safety.hasConditions}
        canFilterEquipment={safety.hasProfile}
      />

      <p className="text-sm text-muted" role="status" aria-live="polite">
        {pluralize(results.length, 'exercise')}
        {isFiltered && results.length > 0 ? ' match' : ''}
      </p>

      {results.length === 0 ? (
        <EmptyState
          illustration="search"
          title="No exercises match"
          description="Try a different word, or clear the filters to see everything."
          action={
            <Button variant="secondary" onClick={reset}>
              Clear filters
            </Button>
          }
        />
      ) : (
        <motion.ul layout className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">
          <AnimatePresence initial={false} mode="popLayout">
            {results.map((exercise) => (
              <motion.li
                key={exercise.id}
                layout
                initial={{ opacity: 0, scale: 0.94 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.94 }}
                transition={SPRING.layout}
              >
                <ExerciseCard
                  exercise={exercise}
                  assessment={safety.assess(exercise)}
                  locked={exercise.isPremium && !safety.isPremium}
                  from={search}
                />
              </motion.li>
            ))}
          </AnimatePresence>
        </motion.ul>
      )}
    </div>
  );
}
