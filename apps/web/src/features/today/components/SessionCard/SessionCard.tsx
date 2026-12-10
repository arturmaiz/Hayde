import { ArrowRight, Clock, ListChecks } from 'lucide-react';

import { Badge, Button, Card } from '@design/primitives';
import { ACTIVITY_META } from '@design/tokens';
import type { PlanSession } from '@hayde/domain';

export interface SessionCardProps {
  session: PlanSession;
}

/** Today's session at a glance with the primary call to action. */
export function SessionCard({ session }: SessionCardProps) {
  const meta = ACTIVITY_META[session.activity];
  return (
    <Card
      padding="lg"
      tone="raised"
      className="grain relative overflow-hidden"
      style={{ '--act': meta.cssVar } as React.CSSProperties}
    >
      <div
        aria-hidden
        className="pointer-events-none absolute -top-24 -right-24 size-64 rounded-full bg-[var(--act)] opacity-20 blur-3xl"
      />
      <Badge color={meta.cssVar}>{meta.label}</Badge>
      <h2 className="mt-3 text-title font-semibold text-fg">{session.title}</h2>
      <p className="mt-1 text-fg-2">{session.focus}</p>
      <dl className="mt-5 flex gap-5 text-sm text-fg-2">
        <div className="flex items-center gap-1.5">
          <Clock className="size-4" aria-hidden />
          <dt className="sr-only">Duration</dt>
          <dd className="tabular-nums">{session.estimatedMinutes} min</dd>
        </div>
        <div className="flex items-center gap-1.5">
          <ListChecks className="size-4" aria-hidden />
          <dt className="sr-only">Exercises</dt>
          <dd className="tabular-nums">{session.main.length} exercises</dd>
        </div>
      </dl>
      <Button
        className="mt-6"
        size="lg"
        fullWidth
        magnetic
        rightIcon={<ArrowRight className="size-4" />}
        disabled
        title="Workout mode is coming next"
      >
        Start workout
      </Button>
    </Card>
  );
}
