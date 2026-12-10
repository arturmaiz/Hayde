import type { Clip } from '../model/pose.types';
import { STAND } from './builders';
import { CONDITIONING_CLIPS } from './conditioning.clips';
import { MINDBODY_CLIPS } from './mindbody.clips';
import { STRENGTH_CLIPS } from './strength.clips';

/** Animation registry keyed by `Exercise.animation`. */
export const CLIPS: Readonly<Record<string, Clip>> = {
  ...STRENGTH_CLIPS,
  ...CONDITIONING_CLIPS,
  ...MINDBODY_CLIPS,
};

/** Shown if an exercise has no authored animation yet (never for the shipped catalog). */
export const IDLE_CLIP: Clip = {
  duration: 4,
  view: 'angle',
  keys: [
    { at: 0, pose: STAND },
    { at: 0.5, pose: { ...STAND, spine: { flex: -2 } } },
  ],
};

export function getClip(animation: string): Clip {
  return CLIPS[animation] ?? IDLE_CLIP;
}

export function hasClip(animation: string): boolean {
  return animation in CLIPS;
}
