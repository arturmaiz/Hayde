import { useId } from 'react';
import { Package, Search, ShieldCheck, X } from 'lucide-react';
import { motion } from 'motion/react';

import { SPRING } from '@design/motion';
import { Chip } from '@design/primitives';
import { ACTIVITY_META } from '@design/tokens';
import { cn } from '@shared/utils/cn';

import { ACTIVITY_FILTERS, type LibraryFilters } from '../../model/library.constants';

export interface LibraryFilterBarProps {
  filters: LibraryFilters;
  onChange: (patch: Partial<LibraryFilters>) => void;
  /** Show "Safe for me" (the user reported injuries or health flags). */
  canFilterSafety: boolean;
  /** Show "My equipment" (the user has a training profile). */
  canFilterEquipment: boolean;
}

/** Search, activity pills and personal filters for the exercise library. */
export function LibraryFilterBar({
  filters,
  onChange,
  canFilterSafety,
  canFilterEquipment,
}: LibraryFilterBarProps) {
  const pill = useId();
  return (
    <div className="space-y-4">
      <div className="relative">
        <Search
          className="pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 text-muted"
          aria-hidden
        />
        <input
          type="search"
          value={filters.query}
          onChange={(e) => onChange({ query: e.target.value })}
          placeholder="Search exercises, muscles or equipment"
          aria-label="Search exercises"
          enterKeyHint="search"
          className="h-12 w-full rounded-full border border-border-strong bg-surface-1 pr-12 pl-12 text-fg outline-none placeholder:text-muted focus-visible:border-accent focus-visible:shadow-[0_0_0_4px_color-mix(in_oklch,var(--accent)_18%,transparent)] [&::-webkit-search-cancel-button]:hidden"
        />
        {filters.query && (
          <button
            type="button"
            onClick={() => onChange({ query: '' })}
            aria-label="Clear search"
            className="absolute top-1/2 right-2 grid size-9 -translate-y-1/2 place-items-center rounded-full text-muted hover:bg-surface-2 hover:text-fg"
          >
            <X className="size-4" aria-hidden />
          </button>
        )}
      </div>

      <div
        role="radiogroup"
        aria-label="Activity"
        className="-mx-4 flex [scrollbar-width:none] gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:px-0"
      >
        {ACTIVITY_FILTERS.map((activity) => {
          const selected = filters.activity === activity;
          const color = activity === 'all' ? 'var(--accent)' : ACTIVITY_META[activity].cssVar;
          return (
            <button
              key={activity}
              type="button"
              role="radio"
              aria-checked={selected}
              onClick={() => onChange({ activity })}
              className={cn(
                'relative inline-flex min-h-10 shrink-0 items-center rounded-full px-4 text-sm font-medium transition-colors',
                selected ? 'text-fg' : 'text-fg-2 hover:bg-surface-2',
              )}
            >
              {selected && (
                <motion.span
                  layoutId={pill}
                  transition={SPRING.layout}
                  className="absolute inset-0 rounded-full border"
                  style={{
                    borderColor: color,
                    background: `color-mix(in oklch, ${color} 16%, transparent)`,
                  }}
                />
              )}
              <span className="relative">
                {activity === 'all' ? 'All' : ACTIVITY_META[activity].label}
              </span>
            </button>
          );
        })}
      </div>

      {(canFilterSafety || canFilterEquipment) && (
        <div className="flex flex-wrap gap-2">
          {canFilterSafety && (
            <Chip
              selected={filters.safeOnly}
              onToggle={(safeOnly) => onChange({ safeOnly })}
              icon={<ShieldCheck className="size-4" aria-hidden />}
            >
              Safe for me
            </Chip>
          )}
          {canFilterEquipment && (
            <Chip
              selected={filters.myEquipment}
              onToggle={(myEquipment) => onChange({ myEquipment })}
              icon={<Package className="size-4" aria-hidden />}
            >
              My equipment
            </Chip>
          )}
        </div>
      )}
    </div>
  );
}
