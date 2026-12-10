import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { queryKeys } from '@shared/api';

import { billingApi } from './billing.api';

export function useEntitlement() {
  return useQuery({
    queryKey: queryKeys.entitlement,
    queryFn: billingApi.getEntitlement,
    staleTime: 5 * 60_000,
  });
}

/** Redirects to Stripe Checkout (production) or upgrades instantly (demo). */
export function useCheckout() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: billingApi.startCheckout,
    onSuccess: async ({ url }) => {
      if (url) {
        window.location.assign(url);
        return;
      }
      await qc.invalidateQueries({ queryKey: queryKeys.entitlement });
    },
  });
}

export function useCustomerPortal() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: billingApi.openPortal,
    onSuccess: async ({ url }) => {
      if (url) {
        window.location.assign(url);
        return;
      }
      await qc.invalidateQueries({ queryKey: queryKeys.entitlement });
    },
  });
}
