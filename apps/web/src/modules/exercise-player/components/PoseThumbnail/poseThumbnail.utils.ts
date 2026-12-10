import type { MuscleGroup } from '@hayde/domain';

import { clipBounds, clipFrame } from '../../engine/clipFrame';
import type { V3 } from '../../engine/math';
import { type Emphasis, muscleEmphasis } from '../../model/muscles.constants';
import type { Clip } from '../../model/pose.types';
import type { Segment } from '../../model/rig.constants';

export interface Stroke {
  id: string;
  from: [number, number];
  to: [number, number];
  width: number;
  depth: number;
  emphasis?: Emphasis;
}

export interface Drawing {
  strokes: Stroke[];
  head: { x: number; y: number; r: number; depth: number };
  viewBox: string;
  floor: { cx: number; cy: number; rx: number };
}

const YAW = (-32 * Math.PI) / 180;
const PITCH = (8 * Math.PI) / 180;

/** Orthographic projection from a 3/4 camera, slightly above. Returns [x, y, depth]. */
function project(p: readonly number[]): [number, number, number] {
  const x = p[0]! * Math.cos(YAW) + p[2]! * Math.sin(YAW);
  const z0 = -p[0]! * Math.sin(YAW) + p[2]! * Math.cos(YAW);
  const y = p[1]! * Math.cos(PITCH) - z0 * Math.sin(PITCH);
  const depth = p[1]! * Math.sin(PITCH) + z0 * Math.cos(PITCH);
  return [x, -y, depth];
}

type Bone = [id: Segment | string, from: string, to: string, width: number, segment?: Segment];

const BONES: Bone[] = [
  ['thighL', 'hipL', 'kneeL', 0.13, 'thighL'],
  ['thighR', 'hipR', 'kneeR', 0.13, 'thighR'],
  ['shinL', 'kneeL', 'ankleL', 0.1, 'shinL'],
  ['shinR', 'kneeR', 'ankleR', 0.1, 'shinR'],
  ['footL', 'heelL', 'toeL', 0.07, 'footL'],
  ['footR', 'heelR', 'toeR', 0.07, 'footR'],
  ['pelvis', 'hipL', 'hipR', 0.2, 'pelvis'],
  ['abdomen', 'pelvis', 'spineMid', 0.2, 'abdomen'],
  ['chest', 'spineMid', 'neckBase', 0.24, 'chest'],
  ['shoulders', 'shoulderL', 'shoulderR', 0.13, 'chest'],
  ['upperArmL', 'shoulderL', 'elbowL', 0.09, 'upperArmL'],
  ['upperArmR', 'shoulderR', 'elbowR', 0.09, 'upperArmR'],
  ['forearmL', 'elbowL', 'wristL', 0.075, 'forearmL'],
  ['forearmR', 'elbowR', 'wristR', 0.075, 'forearmR'],
];

/** Builds a flat drawing of the clip's hero frame, painter-sorted back to front. */
export function drawClip(
  clip: Clip,
  primary: readonly MuscleGroup[],
  secondary: readonly MuscleGroup[],
): Drawing {
  const { frame } = clipFrame(clip, clip.hero ?? 0.5);
  const emphasis = muscleEmphasis(primary, secondary);
  const pts: Record<string, V3> = frame.points;

  const strokes: Stroke[] = BONES.map(([id, a, b, width, segment]) => {
    const pa = project(pts[a]!);
    const pb = project(pts[b]!);
    return {
      id,
      from: [pa[0], pa[1]],
      to: [pb[0], pb[1]],
      width,
      depth: (pa[2] + pb[2]) / 2,
      emphasis: segment ? emphasis.get(segment) : undefined,
    };
  });
  const head = project(frame.points.head);
  strokes.sort((x, y) => x.depth - y.depth);

  const b = clipBounds(clip);
  const corners: [number, number, number][] = [];
  for (const x of [b.min[0], b.max[0]])
    for (const y of [b.min[1], b.max[1] + 0.12])
      for (const z of [b.min[2], b.max[2]]) corners.push(project([x, y, z]));
  const xs = corners.map((c) => c[0]);
  const ys = corners.map((c) => c[1]);
  const pad = 0.18;
  const minX = Math.min(...xs) - pad;
  const minY = Math.min(...ys) - pad;
  const w = Math.max(...xs) - minX + pad;
  const h = Math.max(...ys) - minY + pad;
  const size = Math.max(w, h);
  const vx = minX - (size - w) / 2;
  const vy = minY - (size - h) / 2;
  const floorCenter = project([b.center[0], 0, b.center[2]]);
  const floorRx = Math.min((Math.max(...xs) - Math.min(...xs)) / 2 + 0.1, size / 2);

  return {
    strokes,
    head: { x: head[0], y: head[1], r: 0.105, depth: head[2] },
    viewBox: `${vx.toFixed(3)} ${vy.toFixed(3)} ${size.toFixed(3)} ${size.toFixed(3)}`,
    floor: { cx: floorCenter[0], cy: floorCenter[1], rx: floorRx },
  };
}
