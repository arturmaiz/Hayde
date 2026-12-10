import { useEffect, useRef } from 'react';
import { ArrowLeft, ArrowRight, Sparkles } from 'lucide-react';
import { AnimatePresence, motion, type Variants } from 'motion/react';

import { DURATION, EASE } from '@design/motion';
import { Button, IconButton, Stepper } from '@design/primitives';

import { useOnboardingWizard } from '../../hooks/useOnboardingWizard';
import { STEPS } from '../../model/onboarding.constants';
import type { OnboardingDraft } from '../../model/onboarding.types';
import { AboutStep } from './components/AboutStep';
import { ActivitiesStep } from './components/ActivitiesStep';
import { GoalStep } from './components/GoalStep';
import { InjuriesStep } from './components/InjuriesStep';
import { ScheduleStep } from './components/ScheduleStep';
import { ScreeningStep } from './components/ScreeningStep';

const slide: Variants = {
  enter: (dir: number) => ({ opacity: 0, x: dir * 48 }),
  center: { opacity: 1, x: 0, transition: { duration: DURATION.slow, ease: EASE.emphasized } },
  exit: (dir: number) => ({
    opacity: 0,
    x: dir * -32,
    transition: { duration: DURATION.quick, ease: EASE.exit },
  }),
};

export interface OnboardingWizardProps {
  onFinish: (draft: OnboardingDraft) => void;
  submitting?: boolean;
}

/** Six calm, single-purpose steps: one decision per screen, always reversible. */
export function OnboardingWizard({ onFinish, submitting = false }: OnboardingWizardProps) {
  const { index, direction, draft, step, canContinue, actions } = useOnboardingWizard();
  const headingRef = useRef<HTMLHeadingElement>(null);
  const advanceTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const firstRender = useRef(true);

  // Move focus to the new step's heading so screen readers announce it.
  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    window.scrollTo({ top: 0 });
    headingRef.current?.focus({ preventScroll: true });
  }, [index]);

  useEffect(() => () => clearTimeout(advanceTimer.current), []);

  if (!step) return null;
  const isLast = index === STEPS.length - 1;

  const handleContinue = () => {
    if (!canContinue) return;
    if (isLast) onFinish(draft);
    else actions.next();
  };

  const continueLabel = isLast
    ? 'Build my plan'
    : step.id === 'injuries' && draft.conditions.length === 0
      ? 'No injuries, continue'
      : 'Continue';

  return (
    <div className="flex min-h-dvh flex-col">
      <header className="pt-safe glass sticky top-0 z-20">
        <div className="mx-auto flex h-16 w-full max-w-2xl items-center gap-3 px-5">
          <IconButton
            label="Previous step"
            icon={<ArrowLeft className="size-5" />}
            onClick={actions.back}
            disabled={index === 0}
            className={index === 0 ? 'invisible' : undefined}
          />
          <Stepper
            steps={STEPS.length}
            current={index}
            label="Onboarding progress"
            className="flex-1"
          />
          <span className="w-10 text-right text-xs text-muted tabular-nums">
            {index + 1}/{STEPS.length}
          </span>
        </div>
      </header>

      <main className="mx-auto w-full max-w-2xl flex-1 overflow-x-clip px-5 pt-6 pb-36">
        <AnimatePresence mode="wait" custom={direction} initial={false}>
          <motion.section
            key={step.id}
            custom={direction}
            variants={slide}
            initial="enter"
            animate="center"
            exit="exit"
            aria-labelledby="step-title"
          >
            <h1
              id="step-title"
              ref={headingRef}
              tabIndex={-1}
              className="text-title font-semibold text-fg outline-none"
            >
              {step.title}
            </h1>
            <p className="mt-2 text-fg-2">{step.subtitle}</p>

            <div className="mt-8">
              {step.id === 'goal' && (
                <GoalStep
                  value={draft.goal}
                  onChange={(goal) => {
                    actions.setGoal(goal);
                    clearTimeout(advanceTimer.current);
                    advanceTimer.current = setTimeout(actions.next, 380);
                  }}
                />
              )}
              {step.id === 'activities' && (
                <ActivitiesStep
                  goal={draft.goal}
                  value={draft.activities}
                  onToggle={actions.toggleActivity}
                />
              )}
              {step.id === 'schedule' && (
                <ScheduleStep
                  daysPerWeek={draft.daysPerWeek}
                  sessionMinutes={draft.sessionMinutes}
                  equipment={draft.equipment}
                  onChange={actions.patch}
                  onToggleEquipment={actions.toggleEquipment}
                />
              )}
              {step.id === 'about' && <AboutStep draft={draft} onChange={actions.patch} />}
              {step.id === 'injuries' && (
                <InjuriesStep
                  conditions={draft.conditions}
                  onChange={actions.setCondition}
                  onRemove={actions.removeCondition}
                />
              )}
              {step.id === 'screening' && (
                <ScreeningStep
                  screening={draft.screening}
                  acceptedDisclaimer={draft.acceptedDisclaimer}
                  onAnswer={actions.setScreening}
                  onAcceptDisclaimer={(acceptedDisclaimer) => actions.patch({ acceptedDisclaimer })}
                />
              )}
            </div>
          </motion.section>
        </AnimatePresence>
      </main>

      <footer className="pb-safe glass fixed inset-x-0 bottom-0 z-20 border-t border-border">
        <div className="mx-auto w-full max-w-2xl px-5 py-4">
          <Button
            size="lg"
            fullWidth
            disabled={!canContinue}
            loading={submitting}
            onClick={handleContinue}
            rightIcon={isLast ? <Sparkles className="size-4" /> : <ArrowRight className="size-4" />}
          >
            {continueLabel}
          </Button>
        </div>
      </footer>
    </div>
  );
}
