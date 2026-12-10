import { motion } from 'motion/react';

/** Shown while the 3D player chunk loads: a figure assembling from primitives. */
export function MannequinLoader({ label = 'Loading 3D demo' }: { label?: string }) {
  const seg = (d: string, delay: number) => (
    <motion.path
      d={d}
      stroke="var(--accent)"
      strokeWidth="7"
      strokeLinecap="round"
      fill="none"
      initial={{ pathLength: 0, opacity: 0 }}
      animate={{ pathLength: 1, opacity: 1 }}
      transition={{
        duration: 0.5,
        delay,
        repeat: Infinity,
        repeatDelay: 1.6,
        repeatType: 'reverse',
      }}
    />
  );
  return (
    <div role="status" aria-label={label} className="grid h-full w-full place-items-center">
      <svg viewBox="0 0 100 140" className="h-40 opacity-80" aria-hidden>
        <motion.circle
          cx="50"
          cy="20"
          r="10"
          fill="var(--accent)"
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: 'spring', repeat: Infinity, repeatDelay: 2.2, repeatType: 'reverse' }}
        />
        {seg('M50 34v40', 0.1)}
        {seg('M50 40l-22 22', 0.25)}
        {seg('M50 40l22 22', 0.3)}
        {seg('M50 74l-16 46', 0.45)}
        {seg('M50 74l16 46', 0.5)}
      </svg>
      <span className="sr-only">{label}</span>
    </div>
  );
}
