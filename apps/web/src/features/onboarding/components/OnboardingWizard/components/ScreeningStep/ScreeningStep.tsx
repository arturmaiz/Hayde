import { ShieldAlert } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';

import { DURATION, EASE } from '@design/motion';
import { Checkbox, Toggle } from '@design/primitives';
import { needsConservativeMode, type Screening } from '@hayde/domain';

import { SCREENING_QUESTIONS } from '../../../../model/onboarding.constants';

export interface ScreeningStepProps {
  screening: Screening;
  acceptedDisclaimer: boolean;
  onAnswer: (key: keyof Screening, value: boolean) => void;
  onAcceptDisclaimer: (accepted: boolean) => void;
}

export function ScreeningStep({
  screening,
  acceptedDisclaimer,
  onAnswer,
  onAcceptDisclaimer,
}: ScreeningStepProps) {
  const flagged = needsConservativeMode(screening);
  return (
    <div className="space-y-6">
      <div className="divide-y divide-border rounded-2xl border border-border bg-surface-1">
        {SCREENING_QUESTIONS.map((q) => (
          <Toggle
            key={q.key}
            label={q.label}
            checked={screening[q.key]}
            onChange={(value) => onAnswer(q.key, value)}
            className="px-4 py-3"
          />
        ))}
      </div>

      <AnimatePresence initial={false}>
        {flagged && (
          <motion.div
            key="flag"
            role="status"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: DURATION.base, ease: EASE.emphasized }}
            className="overflow-hidden"
          >
            <div className="flex gap-3 rounded-2xl border border-warning/40 bg-warning/10 p-4 text-sm">
              <ShieldAlert className="mt-0.5 size-5 shrink-0 text-warning" aria-hidden />
              <p className="text-fg-2">
                <span className="font-semibold text-fg">
                  Please check with a doctor before you start.
                </span>{' '}
                Until then we&apos;ll keep your plan gentle: low impact, moderate effort and simpler
                movements.
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <Checkbox
        checked={acceptedDisclaimer}
        onChange={onAcceptDisclaimer}
        label="I understand Hayde is not medical advice"
        description="I'll stop any exercise that causes pain and tell the app so it can adapt."
      />
    </div>
  );
}
