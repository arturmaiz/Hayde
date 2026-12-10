import { Pause, Play, Sparkles } from 'lucide-react';

import { IconButton, SegmentedControl } from '@design/primitives';
import { cn } from '@shared/utils/cn';

import type { CameraView } from '../../../../model/pose.types';

export interface PlayerControlsProps {
  playing: boolean;
  onTogglePlay: () => void;
  progress: number;
  onSeek: (phase: number) => void;
  speed: number;
  onSpeedChange: (speed: number) => void;
  view: CameraView;
  onViewChange: (view: CameraView) => void;
  showMuscles: boolean;
  onShowMusclesChange: (show: boolean) => void;
  exerciseName: string;
}

const VIEWS = [
  { value: 'front', label: 'Front' },
  { value: 'side', label: 'Side' },
  { value: 'angle', label: '3/4' },
] as const;

const SPEEDS = [
  { value: '0.5', label: '½×' },
  { value: '1', label: '1×' },
] as const;

/** Transport (play, scrub, speed) and viewing options for the 3D demo. */
export function PlayerControls({
  playing,
  onTogglePlay,
  progress,
  onSeek,
  speed,
  onSpeedChange,
  view,
  onViewChange,
  showMuscles,
  onShowMusclesChange,
  exerciseName,
}: PlayerControlsProps) {
  return (
    <div className="space-y-3">
      <div className="flex items-center gap-3">
        <IconButton
          label={playing ? `Pause ${exerciseName} demo` : `Play ${exerciseName} demo`}
          icon={playing ? <Pause className="size-5" /> : <Play className="size-5 translate-x-px" />}
          variant="accent"
          onClick={onTogglePlay}
        />
        <input
          type="range"
          min={0}
          max={999}
          step={1}
          value={Math.round(progress * 999)}
          onChange={(e) => onSeek(Number(e.target.value) / 999)}
          aria-label="Position in the movement"
          aria-valuetext={`${Math.round(progress * 100)}% through one rep`}
          className="h-11 min-w-0 flex-1 cursor-pointer accent-[var(--act)]"
        />
        <SegmentedControl
          label="Playback speed"
          size="sm"
          options={SPEEDS}
          value={speed === 0.5 ? '0.5' : '1'}
          onChange={(v) => onSpeedChange(Number(v))}
        />
      </div>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <SegmentedControl
          label="Camera view"
          size="sm"
          options={VIEWS}
          value={view}
          onChange={onViewChange}
        />
        <button
          type="button"
          aria-pressed={showMuscles}
          onClick={() => onShowMusclesChange(!showMuscles)}
          className={cn(
            'inline-flex h-10 items-center gap-1.5 rounded-full border px-3 text-xs font-semibold transition-colors',
            showMuscles
              ? 'border-[var(--act)] bg-[color-mix(in_oklch,var(--act)_16%,transparent)] text-fg'
              : 'border-border-strong text-muted hover:text-fg-2',
          )}
        >
          <Sparkles className="size-3.5" aria-hidden />
          Muscles
        </button>
      </div>
    </div>
  );
}
