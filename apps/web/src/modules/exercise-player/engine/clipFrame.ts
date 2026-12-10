import type { Clip } from '../model/pose.types';
import { sampleClip } from './sampleClip';
import { type RigFrame, solveRig } from './solveRig';

/** The solved rig for a clip at normalised time `phase`. */
export function clipFrame(clip: Clip, phase: number): { frame: RigFrame; label?: string } {
  const { channels, label } = sampleClip(clip, phase);
  return { frame: solveRig(channels, { anchor: clip.anchor, plant: clip.plant }), label };
}

export interface Bounds {
  min: [number, number, number];
  max: [number, number, number];
  center: [number, number, number];
  /** Radius of the bounding sphere around `center`. */
  radius: number;
}

const boundsCache = new WeakMap<Clip, Bounds>();

/** Space the body sweeps over the whole clip: keeps the camera framing steady. */
export function clipBounds(clip: Clip, samples = 24): Bounds {
  const hit = boundsCache.get(clip);
  if (hit) return hit;
  const min: [number, number, number] = [Infinity, Infinity, Infinity];
  const max: [number, number, number] = [-Infinity, -Infinity, -Infinity];
  for (let i = 0; i < samples; i++) {
    const { frame } = clipFrame(clip, i / samples);
    for (const p of Object.values(frame.points)) {
      for (let a = 0; a < 3; a++) {
        min[a] = Math.min(min[a]!, p[a]!);
        max[a] = Math.max(max[a]!, p[a]!);
      }
    }
  }
  min[1] = 0;
  const center: [number, number, number] = [
    (min[0] + max[0]) / 2,
    (min[1] + max[1]) / 2,
    (min[2] + max[2]) / 2,
  ];
  const radius = Math.hypot(max[0] - min[0], max[1] - min[1], max[2] - min[2]) / 2 + 0.15;
  const bounds = { min, max, center, radius };
  boundsCache.set(clip, bounds);
  return bounds;
}
