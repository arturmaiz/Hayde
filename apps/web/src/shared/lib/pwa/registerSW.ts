import { Workbox } from 'workbox-window';

interface Options {
  onNeedRefresh: (update: () => Promise<void>) => void;
}

/** Registers the service worker in production builds only. */
export function registerServiceWorker({ onNeedRefresh }: Options): void {
  if (!import.meta.env.PROD || !('serviceWorker' in navigator)) return;
  const wb = new Workbox('/sw.js', { scope: '/' });
  wb.addEventListener('waiting', () => {
    onNeedRefresh(async () => {
      wb.addEventListener('controlling', () => window.location.reload());
      wb.messageSkipWaiting();
    });
  });
  void wb.register();
}

export async function getServiceWorkerRegistration(): Promise<ServiceWorkerRegistration | null> {
  if (!('serviceWorker' in navigator)) return null;
  return (await navigator.serviceWorker.getRegistration()) ?? null;
}
