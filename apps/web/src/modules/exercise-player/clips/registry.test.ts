import { describe, expect, it } from 'vitest';

import { EXERCISES } from '@hayde/domain';

import { clipFrame } from '../engine/clipFrame';
import { lowestSurface } from '../engine/solveRig';
import { CLIPS, getClip, hasClip, IDLE_CLIP } from './registry';

describe('animation registry', () => {
  it('has an authored animation for every catalog exercise', () => {
    const missing = EXERCISES.filter((e) => !hasClip(e.animation)).map((e) => e.id);
    expect(missing).toEqual([]);
  });

  it('falls back to an idle clip for unknown keys', () => {
    expect(getClip('nope')).toBe(IDLE_CLIP);
  });

  it.each(Object.entries(CLIPS))('%s has valid, ordered keys', (_id, clip) => {
    expect(clip.duration).toBeGreaterThan(0);
    const ats = clip.keys.map((k) => k.at);
    expect(ats[0]).toBe(0);
    expect([...ats].sort((a, b) => a - b)).toEqual(ats);
    expect(ats.every((a) => a >= 0 && a < 1)).toBe(true);
    expect(clip.keys.some((k) => k.label)).toBe(true);
  });

  it.each(Object.entries(CLIPS))(
    '%s never sinks through the floor or produces NaN',
    (_id, clip) => {
      for (let i = 0; i < 32; i++) {
        const { frame } = clipFrame(clip, i / 32);
        for (const p of Object.values(frame.points)) expect(p.every(Number.isFinite)).toBe(true);
        if (!clip.anchor || clip.anchor.kind === 'floor') {
          expect(lowestSurface(frame)).toBeGreaterThan(-1e-6);
        }
      }
    },
  );
});
