import { motion } from 'motion/react';

import { SPRING } from '@design/motion';
import { type BodyRegion, type HealthCondition, regionLabel } from '@hayde/domain';
import { cn } from '@shared/utils/cn';

import { HOTSPOTS, SEVERITY_COLOR } from './bodyMap.constants';

export interface BodyMapProps {
  conditions: readonly HealthCondition[];
  active: BodyRegion | null;
  onSelect: (region: BodyRegion) => void;
  className?: string;
}

/** A calm, gender-neutral figure with tappable joint hotspots. */
export function BodyMap({ conditions, active, onSelect, className }: BodyMapProps) {
  const severityOf = (region: BodyRegion) =>
    conditions.find((c) => c.region === region)?.severity ?? 0;

  return (
    <div className={cn('relative mx-auto aspect-[1/2] w-full max-w-[220px]', className)}>
      <svg viewBox="0 0 200 400" className="absolute inset-0 size-full" aria-hidden>
        <defs>
          <linearGradient id="bm-fill" x1="0" y1="0" x2="0" y2="400" gradientUnits="userSpaceOnUse">
            <stop offset="0" stopColor="var(--surface-3)" />
            <stop offset="1" stopColor="var(--surface-2)" />
          </linearGradient>
        </defs>
        <g fill="url(#bm-fill)" stroke="var(--border-strong)" strokeWidth="1.2">
          <circle cx="100" cy="40" r="24" />
          <rect x="91" y="60" width="18" height="18" rx="6" />
          <path d="M62 88 Q100 76 138 88 L134 196 Q100 206 66 196 Z" />
          <path d="M60 90 Q48 96 46 120 L40 214 Q38 226 46 226 Q52 226 54 214 L66 132 Z" />
          <path d="M140 90 Q152 96 154 120 L160 214 Q162 226 154 226 Q148 226 146 214 L134 132 Z" />
          <path d="M68 196 Q82 204 98 204 L94 300 L90 370 Q88 384 80 384 Q72 384 74 370 L72 300 Z" />
          <path d="M132 196 Q118 204 102 204 L106 300 L110 370 Q112 384 120 384 Q128 384 126 370 L128 300 Z" />
        </g>
      </svg>

      {HOTSPOTS.map(({ region, x, y }, i) => {
        const severity = severityOf(region);
        const isActive = active === region;
        const color = SEVERITY_COLOR[severity];
        return (
          <button
            key={`${region}-${String(i)}`}
            type="button"
            aria-label={`${regionLabel(region)}${severity ? `, ${['', 'mild', 'moderate', 'severe'][severity] ?? ''}` : ''}`}
            aria-pressed={severity > 0}
            onClick={() => onSelect(region)}
            style={{ left: `${String((x / 200) * 100)}%`, top: `${String((y / 400) * 100)}%` }}
            className="group absolute grid size-11 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full focus-visible:outline-2 focus-visible:outline-accent"
          >
            {severity > 0 && (
              <motion.span
                aria-hidden
                className="absolute size-7 rounded-full"
                style={{ backgroundColor: color }}
                initial={{ scale: 0.6, opacity: 0.5 }}
                animate={{ scale: [1, 1.7], opacity: [0.45, 0] }}
                transition={{ duration: 1.8, repeat: Infinity, ease: 'easeOut' }}
              />
            )}
            <motion.span
              aria-hidden
              className={cn(
                'relative rounded-full border-2 transition-colors',
                severity
                  ? 'border-transparent'
                  : 'border-fg-2/50 bg-surface-1 group-hover:border-accent',
              )}
              style={severity ? { backgroundColor: color } : undefined}
              animate={{
                width: isActive ? 20 : severity ? 16 : 12,
                height: isActive ? 20 : severity ? 16 : 12,
              }}
              transition={SPRING.bouncy}
            />
            {isActive && (
              <motion.span
                layoutId="bodymap-ring"
                aria-hidden
                className="absolute size-8 rounded-full border-2 border-fg"
                transition={SPRING.snappy}
              />
            )}
          </button>
        );
      })}
    </div>
  );
}
