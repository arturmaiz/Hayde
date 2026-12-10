import { useMemo } from 'react';

import type { MuscleGroup } from '@hayde/domain';
import { cn } from '@shared/utils/cn';

import { getClip } from '../../clips/registry';
import { drawClip } from './poseThumbnail.utils';

export interface PoseThumbnailProps {
  animation: string;
  primaryMuscles?: readonly MuscleGroup[];
  secondaryMuscles?: readonly MuscleGroup[];
  /** CSS color for worked muscles (e.g. the activity accent). */
  color?: string;
  className?: string;
}

/**
 * Lightweight 2D silhouette of an exercise's key position, drawn from the same pose data as
 * the 3D player — so cards never need WebGL.
 */
export function PoseThumbnail({
  animation,
  primaryMuscles = [],
  secondaryMuscles = [],
  color = 'var(--accent)',
  className,
}: PoseThumbnailProps) {
  const drawing = useMemo(
    () => drawClip(getClip(animation), primaryMuscles, secondaryMuscles),
    [animation, primaryMuscles, secondaryMuscles],
  );
  const { strokes, head, viewBox, floor } = drawing;
  const headIndex = strokes.findIndex((s) => s.depth > head.depth);

  const body = strokes.map((s) => (
    <line
      key={s.id}
      x1={s.from[0]}
      y1={s.from[1]}
      x2={s.to[0]}
      y2={s.to[1]}
      strokeWidth={s.width}
      stroke={
        s.emphasis === 'primary'
          ? color
          : s.emphasis === 'secondary'
            ? `color-mix(in oklch, ${color} 45%, var(--fg-2))`
            : 'var(--fg-2)'
      }
      strokeOpacity={s.emphasis ? 1 : 0.55}
      strokeLinecap="round"
    />
  ));
  const headNode = (
    <circle key="head" cx={head.x} cy={head.y} r={head.r} fill="var(--fg-2)" fillOpacity={0.7} />
  );
  if (headIndex === -1) body.push(headNode);
  else body.splice(headIndex, 0, headNode);

  return (
    <svg viewBox={viewBox} className={cn('h-full w-full', className)} aria-hidden>
      <ellipse
        cx={floor.cx}
        cy={floor.cy}
        rx={floor.rx}
        ry={0.08}
        fill="var(--fg)"
        fillOpacity={0.06}
      />
      {body}
    </svg>
  );
}
