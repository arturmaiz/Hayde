import { Chip, NumberTicker, SegmentedControl, Slider } from '@design/primitives';
import { EQUIPMENT, type Equipment } from '@hayde/domain';

import { EQUIPMENT_LABELS } from '../../../../model/onboarding.constants';

const DAY_OPTIONS = [2, 3, 4, 5, 6].map((d) => ({ value: String(d), label: String(d) }));

export interface ScheduleStepProps {
  daysPerWeek: number;
  sessionMinutes: number;
  equipment: readonly Equipment[];
  onChange: (patch: { daysPerWeek?: number; sessionMinutes?: number }) => void;
  onToggleEquipment: (item: Equipment) => void;
}

export function ScheduleStep({
  daysPerWeek,
  sessionMinutes,
  equipment,
  onChange,
  onToggleEquipment,
}: ScheduleStepProps) {
  const weekly = daysPerWeek * sessionMinutes;
  return (
    <div className="space-y-8">
      <section className="space-y-3">
        <h2 className="text-sm font-medium text-fg-2">Training days per week</h2>
        <SegmentedControl
          label="Training days per week"
          options={DAY_OPTIONS}
          value={String(daysPerWeek)}
          onChange={(v) => onChange({ daysPerWeek: Number(v) })}
          className="w-full"
        />
      </section>

      <section className="space-y-3">
        <Slider
          label="Minutes per session"
          min={15}
          max={90}
          step={5}
          value={sessionMinutes}
          onChange={(v) => onChange({ sessionMinutes: v })}
          formatValue={(v) => `${String(v)} min`}
        />
        <p className="text-sm text-muted" aria-live="polite">
          That&apos;s{' '}
          <span className="font-semibold text-fg tabular-nums">
            <NumberTicker value={weekly} />
          </span>{' '}
          minutes of training a week.
        </p>
      </section>

      <section className="space-y-3">
        <div>
          <h2 className="text-sm font-medium text-fg-2">Equipment you can use</h2>
          <p className="text-xs text-muted">
            No equipment? No problem: bodyweight plans work great.
          </p>
        </div>
        <div role="group" aria-label="Equipment" className="flex flex-wrap gap-2">
          {EQUIPMENT.map((item) => (
            <Chip
              key={item}
              selected={equipment.includes(item)}
              onToggle={() => onToggleEquipment(item)}
            >
              {EQUIPMENT_LABELS[item]}
            </Chip>
          ))}
        </div>
      </section>
    </div>
  );
}
