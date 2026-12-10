import { Crown } from 'lucide-react';

import { Button } from '@design/primitives';
import { useCheckout } from '@features/billing';
import { type Exercise, PRICING } from '@hayde/domain';
import { PoseThumbnail } from '@modules/exercise-player';

/** Stands in for the 3D demo and coaching on Premium-only exercises. */
export function PremiumLock({ exercise }: { exercise: Exercise }) {
  const checkout = useCheckout();
  return (
    <div className="relative grid aspect-[4/5] place-items-center overflow-hidden rounded-2xl border border-border bg-surface-1 p-6 sm:aspect-square">
      <PoseThumbnail
        animation={exercise.animation}
        color="var(--act)"
        className="absolute inset-0 p-10 opacity-25 blur-[2px]"
      />
      <div className="relative max-w-xs text-center">
        <span className="mx-auto grid size-12 place-items-center rounded-full bg-[linear-gradient(120deg,oklch(0.85_0.13_85/0.3),oklch(0.75_0.15_320/0.3))]">
          <Crown className="size-6 text-fg" aria-hidden />
        </span>
        <h2 className="mt-4 text-heading font-semibold text-fg">A Premium exercise</h2>
        <p className="mt-2 text-sm text-fg-2">
          Unlock its 3D demo, coaching cues and the full library — plus AI plans that adapt every
          week.
        </p>
        <Button
          className="mt-5"
          fullWidth
          loading={checkout.isPending}
          onClick={() => checkout.mutate('monthly')}
        >
          Go Premium · ${PRICING.monthly.amount}/mo
        </Button>
      </div>
    </div>
  );
}
