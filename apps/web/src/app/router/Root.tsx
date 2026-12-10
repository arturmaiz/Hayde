import { Suspense } from 'react';
import { Outlet } from 'react-router';

import { SplashLoader } from '@design/loaders';

export function Root() {
  return (
    <Suspense fallback={<SplashLoader />}>
      <Outlet />
    </Suspense>
  );
}
