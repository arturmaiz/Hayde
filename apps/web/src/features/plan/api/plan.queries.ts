import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { type GenerateReason, queryKeys } from '@shared/api';

import { planApi } from './plan.api';

export function useActivePlan() {
  return useQuery({ queryKey: queryKeys.plan, queryFn: planApi.getActive });
}

export function useGeneratePlan() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (reason: GenerateReason) => planApi.generate(reason),
    onSuccess: (plan) => qc.setQueryData(queryKeys.plan, plan),
  });
}
