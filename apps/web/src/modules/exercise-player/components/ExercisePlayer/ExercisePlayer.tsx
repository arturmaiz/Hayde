import { lazy, Suspense, useCallback, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';

import { MannequinLoader } from '@design/loaders';
import { useReducedMotionPref } from '@design/motion';
import type { Exercise } from '@hayde/domain';
import { cn } from '@shared/utils/cn';

import { getClip } from '../../clips/registry';
import { clipPhases } from '../../engine/sampleClip';
import { muscleEmphasis } from '../../model/muscles.constants';
import type { CameraView } from '../../model/pose.types';
import { PoseThumbnail } from '../PoseThumbnail';
import { PlayerControls } from './components/PlayerControls';
import { canUseWebGL } from './exercisePlayer.utils';
import { PlayerClock } from './playerClock';
import { PlayerErrorBoundary } from './PlayerErrorBoundary';
import { useInView } from './useInView';

const PlayerStage = lazy(() => import('./components/PlayerStage/PlayerStage'));

export interface ExercisePlayerProps {
  exercise: Pick<
    Exercise,
    'name' | 'animation' | 'activity' | 'primaryMuscles' | 'secondaryMuscles'
  >;
  className?: string;
}

/**
 * Interactive 3D demonstration: a mannequin performs the movement on loop. Drag to orbit,
 * switch camera views, slow it down or scrub to any position. Worked muscles glow.
 */
export function ExercisePlayer({ exercise, className }: ExercisePlayerProps) {
  const clip = getClip(exercise.animation);
  const reduced = useReducedMotionPref();
  const stageRef = useRef<HTMLDivElement>(null);
  const active = useInView(stageRef);
  const initialPhase = reduced ? (clip.hero ?? 0.5) : 0;
  const [clock] = useState(() => new PlayerClock(initialPhase));

  const [playing, setPlaying] = useState(!reduced);
  const [speed, setSpeed] = useState(1);
  const [view, setView] = useState<CameraView>(clip.view ?? 'angle');
  const [showMuscles, setShowMuscles] = useState(true);
  const [progress, setProgress] = useState(initialPhase);
  const [label, setLabel] = useState<string | undefined>(clip.keys[0]?.label);
  const [seekToken, setSeekToken] = useState(0);
  const [webgl] = useState(canUseWebGL);

  const emphasis = useMemo(
    () => (showMuscles ? muscleEmphasis(exercise.primaryMuscles, exercise.secondaryMuscles) : null),
    [showMuscles, exercise.primaryMuscles, exercise.secondaryMuscles],
  );
  const phases = useMemo(() => clipPhases(clip), [clip]);
  const onTick = useCallback((phase: number, next: string | undefined) => {
    setProgress(phase);
    setLabel(next);
  }, []);
  const seek = (phase: number) => {
    clock.seek(phase);
    setPlaying(false);
    setProgress(phase);
    setSeekToken((n) => n + 1);
  };

  const accentVar = `--act-${exercise.activity}`;
  const fallback = (
    <div className="grid h-full place-items-center p-8">
      <PoseThumbnail
        animation={exercise.animation}
        primaryMuscles={exercise.primaryMuscles}
        secondaryMuscles={exercise.secondaryMuscles}
        color="var(--act)"
        className="max-h-[80%]"
      />
      <p className="text-center text-sm text-muted">3D preview isn’t available on this device.</p>
    </div>
  );

  return (
    <section
      aria-label={`${exercise.name} demonstration`}
      className={cn('space-y-4', className)}
      style={{ '--act': `var(${accentVar})` } as React.CSSProperties}
    >
      <div
        ref={stageRef}
        className="relative aspect-[4/5] w-full overflow-hidden rounded-2xl border border-border bg-[radial-gradient(120%_90%_at_50%_10%,color-mix(in_oklch,var(--act)_18%,var(--surface-1)),var(--surface-1)_70%)] sm:aspect-square"
      >
        <p className="sr-only">
          Animated 3D mannequin performing {exercise.name}.
          {phases.length > 0 && ` Phases: ${phases.join(', then ')}.`} Drag to rotate the view.
        </p>
        {webgl ? (
          <PlayerErrorBoundary fallback={fallback}>
            <Suspense fallback={<MannequinLoader />}>
              <PlayerStage
                clip={clip}
                clock={clock}
                playing={playing}
                speed={speed}
                view={view}
                active={active}
                instant={reduced}
                emphasis={emphasis}
                accentVar={accentVar}
                seekToken={seekToken}
                onTick={onTick}
              />
            </Suspense>
          </PlayerErrorBoundary>
        ) : (
          fallback
        )}
        <div
          className="pointer-events-none absolute inset-x-0 bottom-0 flex justify-center p-4"
          aria-hidden
        >
          <AnimatePresence mode="wait" initial={false}>
            {label && (
              <motion.span
                key={label}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.2 }}
                className="rounded-full border border-border bg-surface-1/80 px-3.5 py-1.5 text-sm font-medium text-fg shadow-2 backdrop-blur"
              >
                {label}
              </motion.span>
            )}
          </AnimatePresence>
        </div>
      </div>
      <PlayerControls
        exerciseName={exercise.name}
        playing={playing}
        onTogglePlay={() => setPlaying((p) => !p)}
        progress={progress}
        onSeek={seek}
        speed={speed}
        onSpeedChange={setSpeed}
        view={view}
        onViewChange={setView}
        showMuscles={showMuscles}
        onShowMusclesChange={setShowMuscles}
      />
    </section>
  );
}
