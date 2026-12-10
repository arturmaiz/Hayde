import { getBackend } from '@shared/api';

export const authApi = {
  getUser: () => getBackend().auth.getUser(),
  onChange: (cb: Parameters<ReturnType<typeof getBackend>['auth']['onChange']>[0]) =>
    getBackend().auth.onChange(cb),
  signUp: (input: Parameters<ReturnType<typeof getBackend>['auth']['signUp']>[0]) =>
    getBackend().auth.signUp(input),
  signIn: (input: Parameters<ReturnType<typeof getBackend>['auth']['signIn']>[0]) =>
    getBackend().auth.signIn(input),
  magicLink: (email: string) => getBackend().auth.signInWithMagicLink(email),
  oauth: (provider: 'google' | 'apple') => getBackend().auth.signInWithOAuth(provider),
  signOut: () => getBackend().auth.signOut(),
};
