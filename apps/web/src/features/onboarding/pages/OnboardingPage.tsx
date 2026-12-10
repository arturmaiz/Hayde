import { useState } from 'react';
import { useNavigate } from 'react-router';
import { AnimatePresence, motion } from 'motion/react';

import { toast } from '@design/feedback';
import { PlanGenerationLoader } from '@design/loaders';
import { fade } from '@design/motion';
import { useGeneratePlan } from '@features/plan';
import { useSaveProfile } from '@features/profile';
import type { TrainingProfile } from '@hayde/domain';
import { type StoredPlan, toUserMessage } from '@shared/api';

import { OnboardingWizard } from '../components/OnboardingWizard';
import { PlanReveal } from '../components/PlanReveal';
import { DRAFT_STORAGE_KEY } from '../model/onboarding.constants';
import type { OnboardingDraft } from '../model/onboarding.types';
import { buildGenerationStages, draftToTrainingProfile } from '../utils/onboarding.utils';

type Phase =
  | { kind: 'wizard' }
  | { kind: 'generating'; stages: string[]; result: StoredPlan | null }
  | { kind: 'reveal'; result: StoredPlan };

export default function OnboardingPage() {
  const navigate = useNavigate();
  const saveProfile = useSaveProfile();
  const generatePlan = useGeneratePlan();
  const [phase, setPhase] = useState<Phase>({ kind: 'wizard' });

  const finish = async (draft: OnboardingDraft) => {
    let training: TrainingProfile;
    try {
      training = draftToTrainingProfile(draft);
    } catch {
      toast.error('Some answers look incomplete. Please review them.');
      return;
    }
    setPhase({ kind: 'generating', stages: buildGenerationStages(training), result: null });
    try {
      await saveProfile.mutateAsync({ training });
      const result = await generatePlan.mutateAsync('onboarding');
      await saveProfile.mutateAsync({ onboardedAt: new Date().toISOString() });
      sessionStorage.removeItem(DRAFT_STORAGE_KEY);
      setPhase((p) => (p.kind === 'generating' ? { ...p, result } : p));
    } catch (error) {
      toast.error(toUserMessage(error));
      setPhase({ kind: 'wizard' });
    }
  };

  return (
    <AnimatePresence mode="wait">
      {phase.kind === 'wizard' && (
        <motion.div key="wizard" variants={fade} initial="hidden" animate="show" exit="exit">
          <OnboardingWizard onFinish={(draft) => void finish(draft)} />
        </motion.div>
      )}
      {phase.kind === 'generating' && (
        <motion.div
          key="generating"
          variants={fade}
          initial="hidden"
          animate="show"
          exit="exit"
          className="grid min-h-dvh place-items-center px-5"
        >
          <PlanGenerationLoader
            stages={phase.stages}
            done={phase.result !== null}
            onComplete={() => {
              if (phase.result) setPhase({ kind: 'reveal', result: phase.result });
            }}
          />
        </motion.div>
      )}
      {phase.kind === 'reveal' && (
        <motion.div key="reveal" variants={fade} initial="hidden" animate="show" exit="exit">
          <PlanReveal
            stored={phase.result}
            onContinue={() => navigate('/today', { replace: true })}
          />
        </motion.div>
      )}
    </AnimatePresence>
  );
}
