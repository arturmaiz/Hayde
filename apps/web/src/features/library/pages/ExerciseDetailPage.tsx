import { Link, useLocation, useParams } from 'react-router';
import { ArrowLeft, Repeat2, Timer, Wind, XCircle } from 'lucide-react';

import { EmptyState } from '@design/feedback';
import { Badge, Button } from '@design/primitives';
import { ACTIVITY_META } from '@design/tokens';
import { Reveal } from '@design/transitions';
import { getExercise } from '@hayde/domain';
import { ExercisePlayer } from '@modules/exercise-player';

import { DifficultyMeter } from '../components/DifficultyMeter';
import { PremiumLock } from '../components/PremiumLock';
import { SafetyCallout } from '../components/SafetyCallout';
import { VariationLinks } from '../components/VariationLinks';
import { useExerciseSafety } from '../hooks/useExerciseSafety';
import { humanize } from '../utils/library.utils';

export default function ExerciseDetailPage() {
  const { exerciseId = '' } = useParams();
  const location = useLocation();
  const from = (location.state as { from?: string } | null)?.from ?? '';
  const exercise = getExercise(exerciseId);
  const safety = useExerciseSafety();

  const back = (
    <Link
      to={`/library${from}`}
      className="inline-flex min-h-11 items-center gap-1.5 rounded-full pr-3 text-sm font-medium text-fg-2 hover:text-fg"
    >
      <ArrowLeft className="size-4" aria-hidden />
      Library
    </Link>
  );

  if (!exercise) {
    return (
      <div className="space-y-4">
        {back}
        <EmptyState
          illustration="dumbbell"
          title="Exercise not found"
          description="It may have been renamed. Browse the library to find it."
          action={
            <Button onClick={() => history.back()} variant="secondary">
              Go back
            </Button>
          }
        />
      </div>
    );
  }

  const meta = ACTIVITY_META[exercise.activity];
  const locked = exercise.isPremium && !safety.isPremium;
  const MeasureIcon = exercise.measure === 'reps' ? Repeat2 : Timer;

  return (
    <article className="space-y-5 pb-4" style={{ '--act': meta.cssVar } as React.CSSProperties}>
      {back}
      <div className="grid gap-6 md:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)] md:gap-10">
        <div className="md:sticky md:top-8 md:self-start">
          {locked ? (
            <PremiumLock exercise={exercise} />
          ) : (
            <ExercisePlayer key={exercise.id} exercise={exercise} />
          )}
        </div>

        <div className="min-w-0 space-y-7">
          <header>
            <div className="flex flex-wrap items-center gap-2">
              <Badge color={meta.cssVar}>{meta.label}</Badge>
              {exercise.isPremium && <Badge tone="premium">Premium</Badge>}
              {exercise.unilateral && <Badge>Each side</Badge>}
            </div>
            <h1 className="mt-3 text-title font-semibold text-balance text-fg">{exercise.name}</h1>
            <p className="mt-2 text-fg-2">{exercise.summary}</p>
            <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2">
              <DifficultyMeter level={exercise.difficulty} />
              <span className="inline-flex items-center gap-1.5 text-xs text-muted">
                <MeasureIcon className="size-3.5" aria-hidden />
                {exercise.measure === 'reps'
                  ? 'Counted in reps'
                  : exercise.measure === 'time'
                    ? 'Timed'
                    : 'Distance'}
              </span>
            </div>
          </header>

          <SafetyCallout
            exercise={exercise}
            assessment={safety.assess(exercise)}
            ctx={safety.ctx}
            hasConditions={safety.hasConditions}
          />

          {!locked && (
            <Reveal>
              <section aria-labelledby="how-to">
                <h2 id="how-to" className="text-heading font-semibold text-fg">
                  How to do it
                </h2>
                <ol className="mt-3 space-y-3">
                  {exercise.cues.map((cue, i) => (
                    <li key={cue} className="flex gap-3">
                      <span className="grid size-7 shrink-0 place-items-center rounded-full bg-[color-mix(in_oklch,var(--act)_18%,transparent)] text-sm font-semibold text-fg tabular-nums">
                        {i + 1}
                      </span>
                      <span className="pt-0.5 text-fg">{cue}</span>
                    </li>
                  ))}
                </ol>
                <p className="mt-4 flex items-start gap-2.5 rounded-xl bg-surface-2 p-3.5 text-sm text-fg-2">
                  <Wind className="mt-0.5 size-4 shrink-0 text-[var(--act)]" aria-hidden />
                  <span>
                    <span className="font-semibold text-fg">Breathing. </span>
                    {exercise.breathing}
                  </span>
                </p>
              </section>
            </Reveal>
          )}

          {!locked && exercise.mistakes.length > 0 && (
            <Reveal>
              <section aria-labelledby="mistakes">
                <h2 id="mistakes" className="text-heading font-semibold text-fg">
                  Common mistakes
                </h2>
                <ul className="mt-3 space-y-2">
                  {exercise.mistakes.map((m) => (
                    <li key={m} className="flex items-start gap-2.5 text-fg-2">
                      <XCircle className="mt-0.5 size-4 shrink-0 text-danger" aria-hidden />
                      {m}
                    </li>
                  ))}
                </ul>
              </section>
            </Reveal>
          )}

          <Reveal>
            <section aria-labelledby="muscles" className="space-y-3">
              <h2 id="muscles" className="text-heading font-semibold text-fg">
                Muscles &amp; equipment
              </h2>
              <ul className="flex flex-wrap gap-2" aria-label="Main muscles">
                {exercise.primaryMuscles.map((m) => (
                  <li key={m}>
                    <Badge color={meta.cssVar}>{humanize(m)}</Badge>
                  </li>
                ))}
                {exercise.secondaryMuscles.map((m) => (
                  <li key={m}>
                    <Badge>{humanize(m)}</Badge>
                  </li>
                ))}
              </ul>
              <p className="text-sm text-fg-2">
                {exercise.equipment.length === 0
                  ? 'No equipment needed.'
                  : `You’ll need: ${exercise.equipment.map((e) => humanize(e).toLowerCase()).join(', ')}.`}
              </p>
            </section>
          </Reveal>

          <VariationLinks exercise={exercise} />
        </div>
      </div>
    </article>
  );
}
