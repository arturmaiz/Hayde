import { Trash2 } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';

import { DURATION, EASE } from '@design/motion';
import { Button, SegmentedControl, TextField } from '@design/primitives';
import { type HealthCondition, regionLabel, type Severity } from '@hayde/domain';

import { SEVERITY_OPTIONS } from '../../../../../../model/onboarding.constants';

export interface ConditionEditorProps {
  condition: HealthCondition;
  onChange: (condition: HealthCondition) => void;
  onRemove: () => void;
}

const SEGMENTS = SEVERITY_OPTIONS.map((o) => ({ value: String(o.value), label: o.label }));

/** Severity + note for one body region. */
export function ConditionEditor({ condition, onChange, onRemove }: ConditionEditorProps) {
  const option = SEVERITY_OPTIONS.find((o) => o.value === condition.severity);
  const name = regionLabel(condition.region);
  return (
    <div className="space-y-4 rounded-2xl border border-border bg-surface-1 p-4 shadow-1">
      <div className="flex items-center justify-between gap-3">
        <h3 className="font-semibold text-fg capitalize">{name}</h3>
        <Button
          variant="ghost"
          size="sm"
          leftIcon={<Trash2 className="size-4" />}
          onClick={onRemove}
          aria-label={`Remove ${name}`}
        >
          Remove
        </Button>
      </div>
      <SegmentedControl
        label={`How much does your ${name} bother you?`}
        options={SEGMENTS}
        value={String(condition.severity)}
        onChange={(v) => onChange({ ...condition, severity: Number(v) as Severity })}
        className="w-full"
      />
      <AnimatePresence mode="wait" initial={false}>
        <motion.p
          key={condition.severity}
          initial={{ opacity: 0, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -4 }}
          transition={{ duration: DURATION.quick, ease: EASE.standard }}
          className="text-sm text-fg-2"
        >
          {option?.description}
        </motion.p>
      </AnimatePresence>
      <TextField
        label="Anything else? (optional)"
        maxLength={280}
        value={condition.note ?? ''}
        hint="e.g. “Hurts when I lift my arm overhead”"
        onChange={(e) => onChange({ ...condition, note: e.target.value || undefined })}
      />
    </div>
  );
}
