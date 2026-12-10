import { motion } from 'motion/react';
import { Slider as RadixSlider } from 'radix-ui';

import { cn } from '@shared/utils/cn';

export interface SliderProps {
  value: number;
  onChange: (value: number) => void;
  min: number;
  max: number;
  step?: number;
  label: string;
  formatValue?: (value: number) => string;
  className?: string;
}

/** Large touch-friendly slider showing its value prominently. */
export function Slider({
  value,
  onChange,
  min,
  max,
  step = 1,
  label,
  formatValue,
  className,
}: SliderProps) {
  const pct = ((value - min) / (max - min)) * 100;
  return (
    <div className={cn('w-full', className)}>
      <div className="mb-3 flex items-baseline justify-between">
        <span className="text-sm font-medium text-fg-2">{label}</span>
        <motion.span
          key={value}
          initial={{ y: -6, opacity: 0.4 }}
          animate={{ y: 0, opacity: 1 }}
          className="tabular text-heading font-semibold"
        >
          {formatValue ? formatValue(value) : value}
        </motion.span>
      </div>
      <RadixSlider.Root
        value={[value]}
        onValueChange={([v]) => v !== undefined && onChange(v)}
        min={min}
        max={max}
        step={step}
        aria-label={label}
        className="relative flex h-8 w-full touch-none items-center select-none"
      >
        <RadixSlider.Track className="relative h-2 grow overflow-hidden rounded-full bg-surface-3">
          <RadixSlider.Range className="bg-accent-gradient absolute h-full" />
        </RadixSlider.Track>
        <RadixSlider.Thumb
          className="block size-7 rounded-full border-4 border-accent bg-white shadow-2 transition-transform focus-visible:scale-110 active:scale-115"
          aria-valuetext={formatValue ? formatValue(value) : String(value)}
          style={{ '--pct': `${pct}%` } as React.CSSProperties}
        />
      </RadixSlider.Root>
    </div>
  );
}
