import type { ReactNode } from 'react';
import { Drawer } from 'vaul';

import { cn } from '@shared/utils/cn';

export interface SheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: ReactNode;
  description?: ReactNode;
  children?: ReactNode;
  /** Snap points as fractions of the viewport, e.g. [0.5, 1]. */
  snapPoints?: number[];
  className?: string;
}

/**
 * Bottom sheet: drag to dismiss with velocity-based snapping, backdrop that
 * fades with drag progress, focus trapped while open (vaul + Radix).
 */
export function Sheet({
  open,
  onOpenChange,
  title,
  description,
  children,
  snapPoints,
  className,
}: SheetProps) {
  return (
    <Drawer.Root open={open} onOpenChange={onOpenChange} {...(snapPoints ? { snapPoints } : {})}>
      <Drawer.Portal>
        <Drawer.Overlay className="fixed inset-0 z-50 bg-black/55 backdrop-blur-[3px]" />
        <Drawer.Content
          className={cn(
            'fixed inset-x-0 bottom-0 z-50 mx-auto flex max-h-[92dvh] w-full max-w-xl flex-col rounded-t-2xl border border-border bg-surface-1 shadow-3 outline-none',
            className,
          )}
        >
          <div
            className="mx-auto mt-3 h-1.5 w-11 shrink-0 rounded-full bg-border-strong"
            aria-hidden
          />
          <div className="px-6 pt-4">
            <Drawer.Title className="text-title font-semibold">{title}</Drawer.Title>
            {description ? (
              <Drawer.Description className="mt-1 text-fg-2">{description}</Drawer.Description>
            ) : (
              <Drawer.Description className="sr-only">{title}</Drawer.Description>
            )}
          </div>
          <div className="overflow-y-auto px-6 pt-4 pb-[max(1.5rem,env(safe-area-inset-bottom))]">
            {children}
          </div>
        </Drawer.Content>
      </Drawer.Portal>
    </Drawer.Root>
  );
}
