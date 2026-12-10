import { memo, useEffect, useMemo, useRef, useState } from 'react';
import { ContactShadows } from '@react-three/drei';
import { Canvas, useFrame, useThree } from '@react-three/fiber';

import { clipBounds, clipFrame } from '../../../../engine/clipFrame';
import type { Emphasis } from '../../../../model/muscles.constants';
import type { CameraView, Clip } from '../../../../model/pose.types';
import type { Segment } from '../../../../model/rig.constants';
import { FrameStore, type PlayerClock } from '../../playerClock';
import { CameraRig } from './CameraRig';
import { Mannequin } from './Mannequin';
import { useStageColors } from './stageColors';
import { StageProps } from './StageProps';

export interface PlayerStageProps {
  clip: Clip;
  clock: PlayerClock;
  playing: boolean;
  speed: number;
  view: CameraView;
  /** False while scrolled out of view or the tab is hidden: rendering stops. */
  active: boolean;
  /** Reduced motion: camera cuts instead of gliding. */
  instant: boolean;
  emphasis: ReadonlyMap<Segment, Emphasis> | null;
  /** CSS variable holding the activity colour, e.g. `--act-yoga`. */
  accentVar: string;
  /** Bumped by the parent when it moves the clock (scrubbing) so a paused stage redraws. */
  seekToken: number;
  onTick: (phase: number, label: string | undefined) => void;
}

function Driver({
  clip,
  clock,
  playing,
  speed,
  seekToken,
  frames,
  onTick,
}: Pick<PlayerStageProps, 'clip' | 'clock' | 'playing' | 'speed' | 'seekToken' | 'onTick'> & {
  frames: FrameStore;
}) {
  const invalidate = useThree((s) => s.invalidate);
  const lastReport = useRef({ t: 0, label: undefined as string | undefined });

  useEffect(() => invalidate(), [seekToken, clip, invalidate]);

  // Runs before the mannequin and props (lower priority first) so they read this frame's rig.
  useFrame((state, delta) => {
    if (playing) clock.advance(delta, speed, clip.duration);
    const { frame, label } = clipFrame(clip, clock.phase);
    frames.set(frame);
    const now = state.clock.elapsedTime;
    if (label !== lastReport.current.label || now - lastReport.current.t > 0.1 || !playing) {
      lastReport.current = { t: now, label };
      onTick(clock.phase, label);
    }
  }, -1);
  return null;
}

/** The WebGL scene. Loaded lazily so three.js only downloads when a demo is opened. */
function PlayerStage(props: PlayerStageProps) {
  const { clip, view, active, playing, instant, emphasis, accentVar } = props;
  const [frames] = useState(() => new FrameStore());
  const colors = useStageColors(accentVar);
  const bounds = useMemo(() => clipBounds(clip), [clip]);

  return (
    <Canvas
      frameloop={!active ? 'never' : playing ? 'always' : 'demand'}
      dpr={[1, 2]}
      camera={{ fov: 32, near: 0.05, far: 40, position: [0, 1.2, 5] }}
      gl={{ antialias: true, alpha: true, powerPreference: 'low-power' }}
      aria-hidden
    >
      <Driver {...props} frames={frames} />
      <hemisphereLight args={[0xffffff, 0x445066, 1.1]} />
      <directionalLight position={[2.5, 5, 4]} intensity={1.7} />
      <directionalLight position={[-3, 2.5, -2]} intensity={0.6} />
      <Mannequin colors={colors} emphasis={emphasis} frames={frames} />
      <StageProps props={clip.props ?? []} frames={frames} colors={colors} bounds={bounds} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[bounds.center[0], -0.001, bounds.center[2]]}>
        <circleGeometry args={[Math.max(1.4, bounds.radius * 1.1), 64]} />
        <meshStandardMaterial color={colors.floor} roughness={1} transparent opacity={0.5} />
      </mesh>
      <ContactShadows
        position={[bounds.center[0], 0.002, bounds.center[2]]}
        scale={Math.max(3, bounds.radius * 3)}
        blur={2.2}
        far={1.6}
        opacity={0.5}
        resolution={512}
      />
      <CameraRig bounds={bounds} view={view} instant={instant} />
    </Canvas>
  );
}

export default memo(PlayerStage);
