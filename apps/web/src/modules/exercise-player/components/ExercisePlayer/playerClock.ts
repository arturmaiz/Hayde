import type { RigFrame } from '../../engine/solveRig';

/** Mutable playback position shared by the controls (seek) and the render loop (advance). */
export class PlayerClock {
  phase: number;

  constructor(phase: number) {
    this.phase = phase;
  }

  advance(seconds: number, speed: number, duration: number): void {
    this.phase = (this.phase + (Math.min(seconds, 0.1) * speed) / duration) % 1;
  }

  seek(phase: number): void {
    this.phase = ((phase % 1) + 1) % 1;
  }
}

/** The rig solved for the current frame; written first each frame, then read by the meshes. */
export class FrameStore {
  frame: RigFrame | null = null;

  set(frame: RigFrame): void {
    this.frame = frame;
  }
}
