import type { ReactNode } from 'react';
import { QueryClientProvider } from '@tanstack/react-query';
import { MotionConfig } from 'motion/react';

import { Toaster } from '@design/feedback';
import { useReduceMotionSetting } from '@design/motion';
import { TooltipProvider } from '@design/primitives';
import { SessionProvider } from '@features/auth';
import { queryClient } from '@shared/api';

import { PwaProvider } from './PwaProvider';

/** Composes every app-wide provider in one place. */
export function AppProviders({ children }: { children: ReactNode }) {
  const reduceMotion = useReduceMotionSetting();
  return (
    <QueryClientProvider client={queryClient}>
      <MotionConfig reducedMotion={reduceMotion ? 'always' : 'user'}>
        <TooltipProvider>
          <SessionProvider>
            <PwaProvider>{children}</PwaProvider>
            <Toaster />
          </SessionProvider>
        </TooltipProvider>
      </MotionConfig>
    </QueryClientProvider>
  );
}
