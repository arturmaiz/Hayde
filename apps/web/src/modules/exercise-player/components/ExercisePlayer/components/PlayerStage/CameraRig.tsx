import { type ComponentRef, useEffect, useMemo, useRef } from 'react';
import { OrbitControls } from '@react-three/drei';
import { useFrame, useThree } from '@react-three/fiber';
import { MathUtils, type PerspectiveCamera, Vector3 } from 'three';

import type { Bounds } from '../../../../engine/clipFrame';
import type { CameraView } from '../../../../model/pose.types';
import { VIEW_AZIMUTH } from './stage.utils';

export interface CameraRigProps {
  bounds: Bounds;
  view: CameraView;
  instant: boolean;
}

const ELEVATION = 10;

/** Frames the whole movement and glides between the front / side / angled views. */
export function CameraRig({ bounds, view, instant }: CameraRigProps) {
  const controls = useRef<ComponentRef<typeof OrbitControls>>(null);
  const camera = useThree((s) => s.camera) as PerspectiveCamera;
  const size = useThree((s) => s.size);
  const invalidate = useThree((s) => s.invalidate);
  const goal = useRef<{ azimuth: number; elevation: number; distance: number } | null>(null);

  const target = useMemo(
    () => new Vector3(bounds.center[0], Math.max(bounds.center[1], 0.45), bounds.center[2]),
    [bounds],
  );
  // Fit the bounding sphere in whichever field of view (vertical or horizontal) is tighter.
  const vFov = MathUtils.degToRad(camera.fov);
  const hFov = 2 * Math.atan(Math.tan(vFov / 2) * (size.width / Math.max(size.height, 1)));
  const distance = bounds.radius / Math.sin(Math.min(vFov, hFov) / 2);

  const gl = useThree((s) => s.gl);
  // Let vertical swipes scroll the page on touch screens; horizontal drags still orbit.
  useEffect(() => {
    gl.domElement.style.setProperty('touch-action', 'pan-y');
  });

  useEffect(() => {
    goal.current = { azimuth: VIEW_AZIMUTH[view], elevation: ELEVATION, distance };
    invalidate();
  }, [view, distance, invalidate]);

  useFrame((_, delta) => {
    const c = controls.current;
    const g = goal.current;
    if (!c || !g) return;
    const offset = camera.position.clone().sub(c.target);
    const r = offset.length() || g.distance;
    let az = MathUtils.radToDeg(Math.atan2(offset.x, offset.z));
    let el = MathUtils.radToDeg(Math.asin(MathUtils.clamp(offset.y / r, -1, 1)));
    let dist = r;
    const k = instant ? 1 : 1 - Math.exp(-delta * 7);
    const dAz = ((g.azimuth - az + 540) % 360) - 180;
    az += dAz * k;
    el += (g.elevation - el) * k;
    dist += (g.distance - dist) * k;
    const done =
      Math.abs(dAz) < 0.2 &&
      Math.abs(g.elevation - el) < 0.2 &&
      Math.abs(g.distance - dist) < 0.005;
    const a = MathUtils.degToRad(az);
    const e = MathUtils.degToRad(el);
    camera.position.set(
      c.target.x + dist * Math.cos(e) * Math.sin(a),
      c.target.y + dist * Math.sin(e),
      c.target.z + dist * Math.cos(e) * Math.cos(a),
    );
    c.update();
    if (done) goal.current = null;
    else invalidate();
  });

  return (
    <OrbitControls
      ref={controls}
      makeDefault
      target={target}
      enablePan={false}
      enableDamping={!instant}
      minDistance={distance * 0.55}
      maxDistance={distance * 1.6}
      minPolarAngle={0.15}
      maxPolarAngle={Math.PI / 2 - 0.04}
      onStart={() => {
        goal.current = null;
      }}
    />
  );
}
