import { useContext } from 'react';

import { SessionContext } from '../components/SessionProvider';

export function useSession() {
  return useContext(SessionContext);
}
