import { Suspense } from 'react';
import { useLocation, useOutlet } from 'react-router';

import { OfflineBanner } from '@design/feedback';
import { Spinner } from '@design/loaders';
import { PageTransition } from '@design/transitions';
import { useEntitlement } from '@features/billing';
import { useOnlineStatus } from '@shared/hooks';

import { BottomTabBar } from './BottomTabBar';
import { Sidebar } from './Sidebar';

/** Signed-in layout: sidebar (desktop) / tab bar (mobile) + animated page outlet. */
export function AppShell() {
  const { pathname } = useLocation();
  const outlet = useOutlet();
  const online = useOnlineStatus();
  const { data: entitlement } = useEntitlement();
  const section = pathname.split('/')[1] ?? '';

  return (
    <div className="flex min-h-dvh">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-md focus:bg-accent focus:px-4 focus:py-2 focus:text-on-accent"
      >
        Skip to content
      </a>
      <Sidebar isPremium={entitlement?.tier === 'premium'} />
      <main
        id="main"
        className="min-w-0 flex-1 px-4 pt-[max(20px,env(safe-area-inset-top))] pb-32 sm:px-6 md:px-10 md:pt-10 md:pb-16"
      >
        <div className="mx-auto w-full max-w-5xl">
          <Suspense
            fallback={
              <div className="grid min-h-[50dvh] place-items-center">
                <Spinner />
              </div>
            }
          >
            <PageTransition
              routeKey={section === 'plan' || section === 'library' ? pathname : section}
            >
              {outlet}
            </PageTransition>
          </Suspense>
        </div>
      </main>
      <BottomTabBar />
      <OfflineBanner online={online} />
    </div>
  );
}
