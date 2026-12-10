import type { Goal } from '@hayde/domain';

import { GOAL_OPTIONS } from '../../../../model/onboarding.constants';
import { GOAL_ICONS } from '../../onboardingWizard.icons';
import { OptionCard } from '../OptionCard';

export interface GoalStepProps {
  value: Goal | null;
  onChange: (goal: Goal) => void;
}

export function GoalStep({ value, onChange }: GoalStepProps) {
  return (
    <div role="radiogroup" aria-label="Main goal" className="grid gap-3 sm:grid-cols-2">
      {GOAL_OPTIONS.map((option) => (
        <OptionCard
          key={option.value}
          kind="radio"
          title={option.title}
          description={option.description}
          icon={GOAL_ICONS[option.value]}
          selected={value === option.value}
          onSelect={() => onChange(option.value)}
        />
      ))}
    </div>
  );
}
