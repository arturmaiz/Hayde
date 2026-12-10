export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger' | 'outline';
export type ButtonSize = 'sm' | 'md' | 'lg';

export const BUTTON_BASE =
  'relative inline-flex select-none items-center justify-center gap-2 overflow-hidden font-medium whitespace-nowrap ' +
  'transition-[background-color,box-shadow,color,opacity] duration-200 disabled:pointer-events-none disabled:opacity-45';

export const BUTTON_VARIANTS: Record<ButtonVariant, string> = {
  primary: 'bg-accent-gradient text-on-accent shadow-glow hover:brightness-[1.06]',
  secondary: 'bg-surface-2 text-fg hover:bg-surface-3 shadow-1',
  outline: 'border border-border-strong text-fg hover:bg-surface-2',
  ghost: 'text-fg-2 hover:bg-surface-2 hover:text-fg',
  danger: 'bg-danger/15 text-danger hover:bg-danger/25',
};

export const BUTTON_SIZES: Record<ButtonSize, string> = {
  sm: 'h-9 rounded-md px-3.5 text-sm',
  md: 'h-11 rounded-lg px-5 text-[0.95rem]',
  lg: 'h-14 rounded-xl px-7 text-base',
};
