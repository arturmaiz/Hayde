import { motion } from 'motion/react';

/** Abstract animated rings + orbiting dots — generative brand art, no image assets. */
export function HeroArt() {
  return (
    <div className="absolute inset-0" aria-hidden>
      <div className="absolute top-[-10%] left-[-10%] size-[70%] rounded-full bg-accent/20 blur-[120px]" />
      <div className="absolute right-[-15%] bottom-[10%] size-[60%] rounded-full bg-[var(--act-yoga)]/20 blur-[120px]" />
      <svg viewBox="0 0 600 600" className="absolute top-[12%] left-1/2 w-[78%] -translate-x-1/2">
        {[230, 180, 130].map((r, i) => (
          <motion.circle
            key={r}
            cx="300"
            cy="300"
            r={r}
            fill="none"
            stroke={['var(--act-strength)', 'var(--accent)', 'var(--act-running)'][i]}
            strokeWidth="26"
            strokeLinecap="round"
            strokeDasharray={2 * Math.PI * r}
            initial={{ strokeDashoffset: 2 * Math.PI * r, rotate: -90 }}
            animate={{ strokeDashoffset: 2 * Math.PI * r * (0.18 + i * 0.12) }}
            transition={{ duration: 2.2, delay: 0.2 + i * 0.25, ease: [0.05, 0.7, 0.1, 1] }}
            style={{ originX: '300px', originY: '300px' }}
          />
        ))}
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <motion.circle
            key={i}
            r="5"
            fill="var(--fg)"
            opacity={0.5}
            animate={{
              cx: [300 + 270 * Math.cos(i), 300 + 270 * Math.cos(i + Math.PI)],
              cy: [300 + 270 * Math.sin(i), 300 + 270 * Math.sin(i + Math.PI)],
            }}
            transition={{
              duration: 18 + i * 2,
              repeat: Infinity,
              repeatType: 'mirror',
              ease: 'easeInOut',
            }}
          />
        ))}
      </svg>
    </div>
  );
}
