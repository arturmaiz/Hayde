import { createContext } from 'react';

import type { AuthUser } from '@shared/api';

export interface SessionState {
  status: 'loading' | 'authenticated' | 'anonymous';
  user: AuthUser | null;
}

export const SessionContext = createContext<SessionState>({ status: 'loading', user: null });
