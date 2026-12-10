import type { Clip, Pose, PoseChannels } from '../model/pose.types';

/** `{ hipL: { flex: 90 }, kneeL: 100 }` → `{ 'hipL.flex': 90, kneeL: 100 }`. */
export function flattenPose(pose: Pose): PoseChannels {
  const out: PoseChannels = {};
  for (const [joint, value] of Object.entries(pose)) {
    if (typeof value === 'number') out[joint] = value;
    else if (value) {
      for (const [axis, n] of Object.entries(value as Record<string, number>)) {
        out[`${joint}.${axis}`] = n;
      }
    }
  }
  return out;
}

export interface PreparedClip {
  clip: Clip;
  frames: { at: number; channels: PoseChannels; label?: string }[];
  channels: string[];
}

const cache = new WeakMap<Clip, PreparedClip>();

/** Flattens every key once (base merged in) and remembers the result. */
export function prepareClip(clip: Clip): PreparedClip {
  const hit = cache.get(clip);
  if (hit) return hit;
  const base = clip.base ? flattenPose(clip.base) : {};
  const frames = [...clip.keys]
    .sort((a, b) => a.at - b.at)
    .map((k) => ({ at: k.at, channels: { ...base, ...flattenPose(k.pose) }, label: k.label }));
  const names = new Set<string>();
  for (const f of frames) for (const k of Object.keys(f.channels)) names.add(k);
  const prepared = { clip, frames, channels: [...names] };
  cache.set(clip, prepared);
  return prepared;
}

const easeInOut = (t: number) => 0.5 - Math.cos(Math.PI * t) / 2;

/** Cardinal (Catmull–Rom) interpolation through p1→p2. */
function catmullRom(p0: number, p1: number, p2: number, p3: number, t: number): number {
  const t2 = t * t;
  const t3 = t2 * t;
  return (
    0.5 *
    (2 * p1 +
      (-p0 + p2) * t +
      (2 * p0 - 5 * p1 + 4 * p2 - p3) * t2 +
      (-p0 + 3 * p1 - 3 * p2 + p3) * t3)
  );
}

const wrap = (x: number) => ((x % 1) + 1) % 1;

export interface ClipSample {
  channels: PoseChannels;
  /** Phase label in effect at this time. */
  label?: string;
}

/** Pose at normalised time `phase` (any real number; the clip loops). */
export function sampleClip(clip: Clip, phase: number): ClipSample {
  const { frames, channels } = prepareClip(clip);
  const n = frames.length;
  if (n === 1) return { channels: { ...frames[0]!.channels }, label: frames[0]!.label };

  const t = wrap(phase);
  // Index of the last key at or before t (wrapping to the final key before the first).
  let i = n - 1;
  for (let k = 0; k < n; k++) if (frames[k]!.at <= t) i = k;
  const a = frames[i]!;
  const b = frames[(i + 1) % n]!;
  const span = wrap(b.at - a.at) || 1;
  const local = wrap(t - a.at) / span;

  let label: string | undefined;
  for (let k = 0; k < n; k++) {
    const f = frames[(i - k + n) % n]!;
    if (f.label) {
      label = f.label;
      break;
    }
  }

  const out: PoseChannels = {};
  if (clip.interpolation === 'spline') {
    const p0 = frames[(i - 1 + n) % n]!.channels;
    const p3 = frames[(i + 2) % n]!.channels;
    for (const name of channels) {
      out[name] = catmullRom(
        p0[name] ?? 0,
        a.channels[name] ?? 0,
        b.channels[name] ?? 0,
        p3[name] ?? 0,
        local,
      );
    }
  } else {
    const e = easeInOut(local);
    for (const name of channels) {
      const from = a.channels[name] ?? 0;
      out[name] = from + ((b.channels[name] ?? 0) - from) * e;
    }
  }
  return { channels: out, label };
}

/** Distinct phase labels in time order (for captions and screen readers). */
export function clipPhases(clip: Clip): string[] {
  return prepareClip(clip)
    .frames.map((f) => f.label)
    .filter((l): l is string => Boolean(l));
}
