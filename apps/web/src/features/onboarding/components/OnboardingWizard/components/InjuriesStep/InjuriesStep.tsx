import { useState } from 'react';
import { ShieldCheck } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';

import { fadeUp } from '@design/motion';
import { Chip } from '@design/primitives';
import { type BodyRegion, type HealthCondition, regionLabel } from '@hayde/domain';

import { BodyMap } from './components/BodyMap';
import { SEVERITY_COLOR } from './components/BodyMap/bodyMap.constants';
import { ConditionEditor } from './components/ConditionEditor';

export interface InjuriesStepProps {
  conditions: readonly HealthCondition[];
  onChange: (condition: HealthCondition) => void;
  onRemove: (region: BodyRegion) => void;
}

export function InjuriesStep({ conditions, onChange, onRemove }: InjuriesStepProps) {
  const [active, setActive] = useState<BodyRegion | null>(conditions[0]?.region ?? null);
  const current = conditions.find((c) => c.region === active);

  const select = (region: BodyRegion) => {
    if (!conditions.some((c) => c.region === region)) onChange({ region, severity: 1 });
    setActive(region);
  };

  const remove = (region: BodyRegion) => {
    onRemove(region);
    setActive(null);
  };

  return (
    <div className="grid items-start gap-6 md:grid-cols-[220px_1fr] md:gap-10">
      <BodyMap conditions={conditions} active={active} onSelect={select} />

      <div className="space-y-4">
        {conditions.length > 0 && (
          <div role="group" aria-label="Areas to protect" className="flex flex-wrap gap-2">
            {conditions.map((c) => (
              <Chip
                key={c.region}
                selected={c.region === active}
                color={SEVERITY_COLOR[c.severity]}
                onToggle={() => setActive(c.region)}
                className="capitalize"
              >
                {regionLabel(c.region)}
              </Chip>
            ))}
          </div>
        )}

        <AnimatePresence mode="wait" initial={false}>
          {current ? (
            <motion.div
              key={current.region}
              variants={fadeUp}
              initial="hidden"
              animate="show"
              exit="exit"
            >
              <ConditionEditor
                condition={current}
                onChange={onChange}
                onRemove={() => remove(current.region)}
              />
            </motion.div>
          ) : (
            <motion.div
              key="empty"
              variants={fadeUp}
              initial="hidden"
              animate="show"
              exit="exit"
              className="flex gap-3 rounded-2xl border border-dashed border-border-strong p-4 text-sm text-fg-2"
            >
              <ShieldCheck className="mt-0.5 size-5 shrink-0 text-accent" aria-hidden />
              <p>
                {conditions.length
                  ? 'Tap another area to add it, or continue when you are done.'
                  : 'Nothing bothering you? Great, just continue. You can add an injury later and your plan will adapt.'}
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
