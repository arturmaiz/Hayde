import { Navigate, Outlet } from 'react-router';

import { SplashLoader } from '@design/loaders';
import { useProfile } from '@features/profile';

/** Users must finish onboarding (goals + health) before reaching the app. */
export function RequireOnboarding() {
  const { data: profile, isPending } = useProfile();
  if (isPending) return <SplashLoader />;
  if (!profile?.onboardedAt) return <Navigate to="/onboarding" replace />;
  return <Outlet />;
}
