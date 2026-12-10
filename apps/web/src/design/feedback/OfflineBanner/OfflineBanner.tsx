import { CloudOff, RefreshCw } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';

export interface OfflineBannerProps {
  online: boolean;
  /** Number of actions waiting to sync. */
  pending?: number;
}

/** Subtle pill that slides down while offline or while queued actions sync. */
export function OfflineBanner({ online, pending = 0 }: OfflineBannerProps) {
  const show = !online || pending > 0;
  return (
    <AnimatePresence>
      {show && (
        <motion.div
          role="status"
          aria-live="polite"
          initial={{ y: -40, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: -40, opacity: 0 }}
          transition={{ type: 'spring', stiffness: 400, damping: 32 }}
          className="glass fixed top-[max(10px,env(safe-area-inset-top))] left-1/2 z-40 flex -translate-x-1/2 items-center gap-2 rounded-full border border-border-strong px-4 py-2 text-xs font-medium shadow-2"
        >
          {online ? (
            <>
              <RefreshCw className="size-3.5 animate-spin text-accent" aria-hidden />
              Syncing {pending} {pending === 1 ? 'change' : 'changes'}…
            </>
          ) : (
            <>
              <CloudOff className="size-3.5 text-warning" aria-hidden />
              You’re offline — workouts are saved on this device
            </>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
