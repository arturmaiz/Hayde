import { useMemo } from 'react';

import { useFeatures } from '@features/billing';
import { useProfile } from '@features/profile';
import { assessExercise, buildSafetyContext, type Exercise } from '@hayde/domain';

/** Screens catalog exercises against the signed-in user's injuries, health answers and gear. */
export function useExerciseSafety() {
  const { data: profile, isPending } = useProfile();
  const { isPremium } = useFeatures();

  return useMemo(() => {
    const training = profile?.training ?? null;
    const ctx = training ? buildSafetyContext(training, { includePremium: isPremium }) : null;
    return {
      isPending,
      isPremium,
      /** User reported injuries or a PAR-Q flag: "safe for me" filtering is meaningful. */
      hasConditions: Boolean(ctx && (ctx.conditions.length > 0 || ctx.conservative)),
      hasProfile: Boolean(ctx),
      assess: (exercise: Exercise) => (ctx ? assessExercise(exercise, ctx) : null),
      ctx,
    };
  }, [profile, isPremium, isPending]);
}
