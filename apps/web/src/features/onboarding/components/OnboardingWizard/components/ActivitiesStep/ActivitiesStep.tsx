import { ACTIVITY_META } from '@design/tokens';
import { ACTIVITY_TYPES, type ActivityType, type Goal } from '@hayde/domain';

import { recommendedActivities } from '../../../../utils/onboarding.utils';
import { ACTIVITY_ICONS } from '../../onboardingWizard.icons';
import { OptionCard } from '../OptionCard';

const DESCRIPTIONS: Record<ActivityType, string> = {
  strength: 'Weights and bodyweight training',
  running: 'Easy runs, intervals and drills',
  yoga: 'Flows for balance and flexibility',
  pilates: 'Core control and posture',
  hiit: 'Short, intense circuits',
  mobility: 'Joint health and stretching',
};

export interface ActivitiesStepProps {
  goal: Goal | null;
  value: readonly ActivityType[];
  onToggle: (activity: ActivityType) => void;
}

export function ActivitiesStep({ goal, value, onToggle }: ActivitiesStepProps) {
  const recommended = goal ? recommendedActivities(goal) : [];
  return (
    <div role="group" aria-label="Activities" className="grid gap-3 sm:grid-cols-2">
      {ACTIVITY_TYPES.map((activity) => (
        <OptionCard
          key={activity}
          kind="checkbox"
          title={ACTIVITY_META[activity].label}
          description={DESCRIPTIONS[activity]}
          icon={ACTIVITY_ICONS[activity]}
          color={ACTIVITY_META[activity].cssVar}
          badge={recommended.includes(activity) ? 'Recommended' : undefined}
          selected={value.includes(activity)}
          onSelect={() => onToggle(activity)}
        />
      ))}
    </div>
  );
}
