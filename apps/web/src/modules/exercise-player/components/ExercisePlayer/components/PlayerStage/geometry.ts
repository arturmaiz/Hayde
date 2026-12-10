import { type BufferGeometry, CapsuleGeometry, SphereGeometry } from 'three';

import type { Segment } from '../../../../model/rig.constants';

function capsule(radius: number, total: number): BufferGeometry {
  return new CapsuleGeometry(radius, Math.max(0.001, total - radius * 2), 6, 16);
}

/** One geometry per body segment, sized to the rig. Built once and shared. */
export function buildSegmentGeometry(): Record<Segment, BufferGeometry> {
  const pelvis = new CapsuleGeometry(0.11, 0.1, 6, 16).rotateZ(Math.PI / 2).scale(1, 1, 0.82);
  const foot = new CapsuleGeometry(0.038, 0.15, 4, 12)
    .rotateX(Math.PI / 2)
    .scale(1.25, 0.8, 1)
    .translate(0, 0.03, 0.005);
  const hand = new SphereGeometry(0.045, 12, 10).scale(0.8, 1.25, 0.55);
  return {
    head: new SphereGeometry(0.105, 24, 18),
    neck: capsule(0.045, 0.12),
    chest: capsule(0.125, 0.36).scale(1.42, 1, 0.82),
    abdomen: capsule(0.105, 0.26).scale(1.18, 1, 0.8),
    pelvis,
    deltL: new SphereGeometry(0.066, 16, 12),
    deltR: new SphereGeometry(0.066, 16, 12),
    upperArmL: capsule(0.05, 0.31),
    upperArmR: capsule(0.05, 0.31),
    forearmL: capsule(0.042, 0.28),
    forearmR: capsule(0.042, 0.28),
    handL: hand,
    handR: hand,
    thighL: capsule(0.074, 0.47),
    thighR: capsule(0.074, 0.47),
    shinL: capsule(0.056, 0.45),
    shinR: capsule(0.056, 0.45),
    footL: foot,
    footR: foot,
  };
}
