import { Navigate, Outlet, useLocation } from 'react-router';

import { SplashLoader } from '@design/loaders';
import { useSession } from '@features/auth';

/** Only signed-in users pass; others go to sign-in and come back afterwards. */
export function RequireAuth() {
  const { status } = useSession();
  const location = useLocation();
  if (status === 'loading') return <SplashLoader />;
  if (status === 'anonymous')
    return <Navigate to="/sign-in" replace state={{ from: location.pathname }} />;
  return <Outlet />;
}
