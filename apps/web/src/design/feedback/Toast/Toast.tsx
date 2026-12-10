import { Toaster as Sonner } from 'sonner';

/** Stacked, swipeable toasts (sonner) styled with design tokens. Supports undo actions. */
export function Toaster() {
  return (
    <Sonner
      position="top-center"
      gap={8}
      offset={{ top: 'max(16px, env(safe-area-inset-top))' }}
      mobileOffset={{ top: 'max(12px, env(safe-area-inset-top))' }}
      toastOptions={{
        unstyled: true,
        classNames: {
          toast:
            'glass flex w-[min(92vw,380px)] items-center gap-3 rounded-xl border border-border-strong px-4 py-3 text-sm text-fg shadow-3',
          title: 'font-medium',
          description: 'text-muted',
          actionButton:
            'ml-auto rounded-md bg-accent px-3 py-1.5 text-xs font-semibold text-on-accent',
          cancelButton: 'rounded-md px-2 py-1 text-xs text-muted',
          success: '[&_[data-icon]]:text-success',
          error: '[&_[data-icon]]:text-danger',
        },
      }}
    />
  );
}
