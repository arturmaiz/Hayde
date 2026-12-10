import { Suspense } from 'react';
import { Link, useLocation, useOutlet } from 'react-router';
import { motion } from 'motion/react';

import { LogoMark, Spinner } from '@design/loaders';
import { PageTransition } from '@design/transitions';

import { HeroArt } from './HeroArt';

/** Split layout for auth: brand art on the left (desktop), form on the right. */
export function AuthLayout() {
  const outlet = useOutlet();
  const { pathname } = useLocation();
  return (
    <div className="grid min-h-dvh lg:grid-cols-[1.1fr_1fr]">
      <div className="grain relative hidden overflow-hidden bg-surface-1 lg:block">
        <HeroArt />
        <div className="absolute inset-x-12 bottom-12">
          <motion.blockquote
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="max-w-md text-2xl leading-snug font-medium"
          >
            “Train around your injuries, not through them.”
          </motion.blockquote>
          <p className="mt-3 text-muted">Plans that adapt to your body — every single week.</p>
        </div>
      </div>
      <div className="flex flex-col px-6 pt-[max(24px,env(safe-area-inset-top))] pb-10 sm:px-12">
        <Link to="/" className="flex items-center gap-2.5 self-start">
          <LogoMark className="size-8" />
          <span className="text-lg font-semibold tracking-tight">Hayde</span>
        </Link>
        <div className="flex flex-1 items-center justify-center py-10">
          <Suspense fallback={<Spinner />}>
            <PageTransition routeKey={pathname}>{outlet}</PageTransition>
          </Suspense>
        </div>
      </div>
    </div>
  );
}
