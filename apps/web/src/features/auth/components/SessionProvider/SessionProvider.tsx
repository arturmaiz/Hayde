import { type ReactNode, useEffect, useMemo, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';

import { authApi } from '../../api/auth.api';
import { SessionContext, type SessionState } from './SessionContext';

/** Tracks the signed-in user and clears cached data whenever the user changes. */
export function SessionProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<SessionState>({ status: 'loading', user: null });
  const queryClient = useQueryClient();

  useEffect(() => {
    let active = true;
    void authApi.getUser().then((user) => {
      if (active) setState({ status: user ? 'authenticated' : 'anonymous', user });
    });
    const unsubscribe = authApi.onChange((user) => {
      setState((prev) => {
        if (prev.user?.id !== user?.id) queryClient.clear();
        return { status: user ? 'authenticated' : 'anonymous', user };
      });
    });
    return () => {
      active = false;
      unsubscribe();
    };
  }, [queryClient]);

  const value = useMemo(() => state, [state]);
  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>;
}
