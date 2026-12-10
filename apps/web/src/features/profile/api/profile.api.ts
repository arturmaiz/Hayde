import { getBackend, type ProfileRecord } from '@shared/api';

export const profileApi = {
  get: () => getBackend().profile.get(),
  save: (input: Partial<ProfileRecord>) => getBackend().profile.save(input),
};
