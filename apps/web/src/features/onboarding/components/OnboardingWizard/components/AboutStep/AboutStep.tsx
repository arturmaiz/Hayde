import { TextField } from '@design/primitives';
import type { ExperienceLevel } from '@hayde/domain';

import { EXPERIENCE_OPTIONS } from '../../../../model/onboarding.constants';
import type { OnboardingDraft } from '../../../../model/onboarding.types';
import { aboutErrors } from '../../../../utils/onboarding.utils';
import { EXPERIENCE_ICONS } from '../../onboardingWizard.icons';
import { OptionCard } from '../OptionCard';

type BodyField = 'birthYear' | 'heightCm' | 'weightKg';

export interface AboutStepProps {
  draft: OnboardingDraft;
  onChange: (patch: Partial<OnboardingDraft>) => void;
}

const FIELDS: readonly { key: BodyField; label: string; inputMode: 'numeric' | 'decimal' }[] = [
  { key: 'birthYear', label: 'Birth year', inputMode: 'numeric' },
  { key: 'heightCm', label: 'Height (cm)', inputMode: 'decimal' },
  { key: 'weightKg', label: 'Weight (kg)', inputMode: 'decimal' },
];

export function AboutStep({ draft, onChange }: AboutStepProps) {
  const errors = aboutErrors(draft);
  return (
    <div className="space-y-8">
      <section className="space-y-3">
        <h2 className="text-sm font-medium text-fg-2">Training experience</h2>
        <div role="radiogroup" aria-label="Training experience" className="grid gap-3">
          {EXPERIENCE_OPTIONS.map((option) => (
            <OptionCard
              key={option.value}
              kind="radio"
              title={option.title}
              description={option.description}
              icon={EXPERIENCE_ICONS[option.value]}
              selected={draft.experience === option.value}
              onSelect={() => onChange({ experience: option.value satisfies ExperienceLevel })}
            />
          ))}
        </div>
      </section>

      <section className="space-y-3">
        <div>
          <h2 className="text-sm font-medium text-fg-2">Body (optional)</h2>
          <p className="text-xs text-muted">
            Used for estimates and progress charts, never shared.
          </p>
        </div>
        <div className="grid gap-3 sm:grid-cols-3">
          {FIELDS.map((field) => (
            <TextField
              key={field.key}
              label={field.label}
              inputMode={field.inputMode}
              autoComplete="off"
              maxLength={6}
              value={draft[field.key]}
              error={draft[field.key] ? errors[field.key] : undefined}
              valid={Boolean(draft[field.key]) && !errors[field.key]}
              onChange={(e) => onChange({ [field.key]: e.target.value.replace(/[^\d.]/g, '') })}
            />
          ))}
        </div>
      </section>
    </div>
  );
}
