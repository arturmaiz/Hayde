import { Coffee } from 'lucide-react';

import { EmptyState, SkeletonSwap, TodaySkeleton } from '@design/feedback';
import { useSession } from '@features/auth';
import { useActivePlan } from '@features/plan';
import { greeting, mondayIndex, WEEKDAY_LONG } from '@shared/utils/date';

import { SessionCard } from '../components/SessionCard';

export default function TodayPage() {
  const { user } = useSession();
  const { data: stored, isPending } = useActivePlan();
  const today = mondayIndex(new Date());
  const session = stored?.plan.sessions.find((s) => s.day === today);

  return (
    <div className="mx-auto w-full max-w-2xl space-y-6 px-5 py-8">
      <header>
        <p className="text-sm text-muted">{WEEKDAY_LONG[today]}</p>
        <h1 className="text-title font-semibold text-fg">
          {greeting()}
          {user?.displayName ? `, ${user.displayName}` : ''}
        </h1>
      </header>
      <SkeletonSwap loading={isPending} skeleton={<TodaySkeleton />} label="Loading today">
        {session ? (
          <SessionCard session={session} />
        ) : stored ? (
          <div className="flex items-start gap-3 rounded-2xl border border-border bg-surface-1 p-5">
            <Coffee className="mt-0.5 size-5 text-accent" aria-hidden />
            <div>
              <h2 className="font-semibold text-fg">Rest day</h2>
              <p className="text-sm text-fg-2">
                Recovery is where progress happens. A short walk or some stretching is plenty.
              </p>
            </div>
          </div>
        ) : (
          <EmptyState
            illustration="calendar"
            title="No plan yet"
            description="Finish onboarding to get your personalised plan."
          />
        )}
      </SkeletonSwap>
    </div>
  );
}
