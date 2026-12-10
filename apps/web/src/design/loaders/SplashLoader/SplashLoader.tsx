import { motion } from 'motion/react';

import { LogoMark } from './LogoMark';

/** Full-screen boot splash: logo draws in, wordmark fades up, soft glow breathes. */
export function SplashLoader({ label = 'Loading Hayde' }: { label?: string }) {
  return (
    <div
      role="status"
      aria-label={label}
      className="fixed inset-0 z-[60] grid place-items-center bg-bg"
    >
      <div className="relative flex flex-col items-center">
        <motion.div
          className="absolute -inset-16 rounded-full bg-accent/15 blur-3xl"
          animate={{ scale: [0.9, 1.1, 0.9], opacity: [0.5, 0.9, 0.5] }}
          transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
        />
        <LogoMark animated className="relative size-20" />
        <motion.p
          initial={{ opacity: 0, y: 8, letterSpacing: '0.4em' }}
          animate={{ opacity: 1, y: 0, letterSpacing: '0.22em' }}
          transition={{ delay: 0.6, duration: 0.8, ease: [0.05, 0.7, 0.1, 1] }}
          className="relative mt-5 text-sm font-semibold text-fg-2 uppercase"
        >
          Hayde
        </motion.p>
      </div>
    </div>
  );
}
