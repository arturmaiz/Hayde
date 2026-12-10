import { Matrix4, type Object3D, Quaternion, Vector3 } from 'three';

import type { M3, V3 } from '../../../../engine/math';
import type { SegmentFrame } from '../../../../engine/solveRig';
import type { CameraView } from '../../../../model/pose.types';

const m4 = new Matrix4();

export function quaternionFromM3(rot: M3, out = new Quaternion()): Quaternion {
  m4.set(
    rot[0],
    rot[1],
    rot[2],
    0,
    rot[3],
    rot[4],
    rot[5],
    0,
    rot[6],
    rot[7],
    rot[8],
    0,
    0,
    0,
    0,
    1,
  );
  return out.setFromRotationMatrix(m4);
}

export function applyFrame(object: Object3D, frame: SegmentFrame): void {
  object.position.set(frame.center[0], frame.center[1], frame.center[2]);
  quaternionFromM3(frame.rot, object.quaternion);
}

const UP = new Vector3(0, 1, 0);
const dir = new Vector3();

/** Places a unit-height, y-aligned object (cylinder) between two points. */
export function stretchBetween(object: Object3D, a: V3, b: V3): void {
  dir.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
  const len = dir.length();
  object.position.set((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2);
  object.scale.set(1, Math.max(len, 1e-4), 1);
  if (len > 1e-6) object.quaternion.setFromUnitVectors(UP, dir.multiplyScalar(1 / len));
}

/** Orients an object so its local y axis points along a → b, centred at `center`. */
export function alignAxis(object: Object3D, center: V3, a: V3, b: V3): void {
  dir.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
  object.position.set(center[0], center[1], center[2]);
  if (dir.lengthSq() > 1e-9) object.quaternion.setFromUnitVectors(UP, dir.normalize());
}

/** Camera azimuth (degrees around y) per view: front, profile facing right, three-quarter. */
export const VIEW_AZIMUTH: Record<CameraView, number> = { front: 0, side: -90, angle: -38 };
