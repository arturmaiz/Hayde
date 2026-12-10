import { Link } from 'react-router';
import { Lock, ShieldAlert } from 'lucide-react';
import { motion } from 'motion/react';

import { SPRING } from '@design/motion';
import { ACTIVITY_META } from '@design/tokens';
import {
  type Assessment,
  describeBlockReason,
  type Exercise,
  isBlockedForSafety,
} from '@hayde/domain';
import { PoseThumbnail } from '@modules/exercise-player';

import { DifficultyMeter } from '../DifficultyMeter';

export interface ExerciseCardProps {
  exercise: Exercise;
  assessment: Assessment | null;
  locked: boolean;
  /** Query string to restore when coming back to the library. */
  from: string;
}

/** Library tile: pose silhouette, name, difficulty, and personal flags (unsafe / premium). */
export function ExerciseCard({ exercise, assessment, locked, from }: ExerciseCardProps) {
  const meta = ACTIVITY_META[exercise.activity];
  const unsafe = assessment && isBlockedForSafety(assessment);
  const safetyReason = unsafe
    ? describeBlockReason(
        assessment.reasons.find((r) => r.kind !== 'equipment' && r.kind !== 'premium')!,
      )
    : null;

  return (
    <motion.div
      whileHover={{ y: -3 }}
      whileTap={{ scale: 0.98 }}
      transition={SPRING.snappy}
      className="h-full"
    >
      <Link
        to={`/library/${exercise.id}`}
        state={{ from }}
        className="group flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-surface-1 shadow-1 transition-shadow hover:shadow-2"
        style={{ '--act': meta.cssVar } as React.CSSProperties}
      >
        <div className="relative aspect-square bg-[radial-gradient(110%_80%_at_50%_0%,color-mix(in_oklch,var(--act)_16%,transparent),transparent_70%)] p-3">
          <PoseThumbnail
            animation={exercise.animation}
            primaryMuscles={exercise.primaryMuscles}
            secondaryMuscles={exercise.secondaryMuscles}
            color="var(--act)"
            className={locked ? 'opacity-50 blur-[1px]' : undefined}
          />
          <div className="absolute inset-x-2 top-2 flex justify-between gap-1">
            <span
              className="rounded-full px-2 py-0.5 text-[0.7rem] font-semibold"
              style={{
                color: meta.cssVar,
                background: `color-mix(in oklch, ${meta.cssVar} 14%, transparent)`,
              }}
            >
              {meta.label}
            </span>
            {locked && (
              <span className="inline-flex items-center gap-1 rounded-full bg-surface-2/90 px-2 py-0.5 text-[0.7rem] font-semibold text-fg">
                <Lock className="size-3" aria-hidden />
                Premium
              </span>
            )}
          </div>
          {unsafe && (
            <span className="absolute inset-x-2 bottom-2 inline-flex items-center gap-1 truncate rounded-full bg-warning/15 px-2 py-1 text-[0.7rem] font-semibold text-warning backdrop-blur">
              <ShieldAlert className="size-3.5 shrink-0" aria-hidden />
              <span className="truncate">{safetyReason}</span>
            </span>
          )}
        </div>
        <div className="flex flex-1 flex-col gap-1.5 px-3.5 pt-2.5 pb-3.5">
          <h3 className="leading-snug font-semibold text-fg group-hover:text-[var(--act)]">
            {exercise.name}
          </h3>
          <DifficultyMeter level={exercise.difficulty} className="mt-auto" />
          {(unsafe || locked) && (
            <span className="sr-only">
              {[
                unsafe && `Not recommended for you right now: ${safetyReason}.`,
                locked && 'Premium exercise.',
              ]
                .filter(Boolean)
                .join(' ')}
            </span>
          )}
        </div>
      </Link>
    </motion.div>
  );
}
