import { Navigate, Outlet } from 'react-router';

import { SplashLoader } from '@design/loaders';
import { useSession } from '@features/auth';

export function RedirectIfAuthed({ to = '/today' }: { to?: string }) {
  const { status } = useSession();
  if (status === 'loading') return <SplashLoader />;
  if (status === 'authenticated') return <Navigate to={to} replace />;
  return <Outlet />;
}
