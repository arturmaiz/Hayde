import { Link } from 'react-router';
import { ArrowRight, Package, ShieldAlert, ShieldCheck } from 'lucide-react';

import {
  type Assessment,
  describeBlockReason,
  type Exercise,
  EXERCISES,
  findSafeSubstitute,
  isBlockedForSafety,
  type SafetyContext,
} from '@hayde/domain';
import { cn } from '@shared/utils/cn';

export interface SafetyCalloutProps {
  exercise: Exercise;
  assessment: Assessment | null;
  ctx: SafetyContext | null;
  hasConditions: boolean;
}

/** Personal verdict for this exercise: safe, needs gear, or not right now (with a safer swap). */
export function SafetyCallout({ exercise, assessment, ctx, hasConditions }: SafetyCalloutProps) {
  if (!assessment || !ctx) return null;

  if (isBlockedForSafety(assessment)) {
    const reasons = assessment.reasons.filter(
      (r) => r.kind !== 'premium' && r.kind !== 'equipment',
    );
    const swap = findSafeSubstitute(exercise, EXERCISES, ctx);
    return (
      <div role="note" className="rounded-2xl border border-warning/30 bg-warning/10 p-4">
        <div className="flex items-start gap-3">
          <ShieldAlert className="mt-0.5 size-5 shrink-0 text-warning" aria-hidden />
          <div className="min-w-0">
            <p className="font-semibold text-fg">Not in your plan right now</p>
            <ul className="mt-1 space-y-0.5 text-sm text-fg-2">
              {reasons.map((r, i) => (
                <li key={i}>{describeBlockReason(r)}.</li>
              ))}
            </ul>
            {swap && (
              <Link
                to={`/library/${swap.exercise.id}`}
                className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-accent hover:underline"
              >
                Try {swap.exercise.name} instead
                <ArrowRight className="size-4" aria-hidden />
              </Link>
            )}
          </div>
        </div>
      </div>
    );
  }

  const missing = assessment.reasons.find((r) => r.kind === 'equipment');
  if (missing) {
    return (
      <Banner icon={<Package className="size-5 text-muted" aria-hidden />} tone="neutral">
        {describeBlockReason(missing)} — add it in your profile to get it in your plan.
      </Banner>
    );
  }

  if (!hasConditions) return null;
  return (
    <Banner icon={<ShieldCheck className="size-5 text-success" aria-hidden />} tone="success">
      Safe for your profile — it respects every condition you told us about.
    </Banner>
  );
}

function Banner({
  icon,
  tone,
  children,
}: {
  icon: React.ReactNode;
  tone: 'neutral' | 'success';
  children: React.ReactNode;
}) {
  return (
    <div
      role="note"
      className={cn(
        'flex items-start gap-3 rounded-2xl border p-4 text-sm',
        tone === 'success'
          ? 'border-success/25 bg-success/10 text-fg'
          : 'border-border bg-surface-2 text-fg-2',
      )}
    >
      <span className="mt-px shrink-0">{icon}</span>
      <p>{children}</p>
    </div>
  );
}
