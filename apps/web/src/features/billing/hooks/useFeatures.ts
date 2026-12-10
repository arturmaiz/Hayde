import { featuresFor } from '@hayde/domain';

import { useEntitlement } from '../api/billing.queries';

/** Mirrors the server-enforced feature matrix for UI gating. */
export function useFeatures() {
  const { data } = useEntitlement();
  const tier = data?.tier ?? 'free';
  return { tier, isPremium: tier === 'premium', features: featuresFor(tier) };
}
