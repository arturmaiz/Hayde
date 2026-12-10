import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { type ProfileRecord, queryKeys } from '@shared/api';

import { profileApi } from './profile.api';

export function useProfile(enabled = true) {
  return useQuery({ queryKey: queryKeys.profile, queryFn: profileApi.get, enabled });
}

export function useSaveProfile() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: Partial<ProfileRecord>) => profileApi.save(input),
    onSuccess: (profile) => qc.setQueryData(queryKeys.profile, profile),
  });
}
