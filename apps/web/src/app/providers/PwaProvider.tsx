import { type ReactNode, useEffect } from 'react';

import { toast } from '@design/feedback';
import { registerServiceWorker } from '@shared/lib/pwa/registerSW';

/** Registers the service worker and offers a non-intrusive "update available" toast. */
export function PwaProvider({ children }: { children: ReactNode }) {
  useEffect(() => {
    registerServiceWorker({
      onNeedRefresh: (update) =>
        toast('A fresh version of Hayde is ready', {
          duration: Infinity,
          action: { label: 'Update', onClick: () => void update() },
        }),
    });
  }, []);
  return <>{children}</>;
}
