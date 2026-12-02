import React from 'react';
import { cn } from './cn';

export type PixelButtonVariant =
  | 'primary'
  | 'emerald'
  | 'purple'
  | 'secondary'
  | 'danger'
  | 'ghost';

export type PixelButtonSize = 'sm' | 'md' | 'lg';

export interface PixelButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: PixelButtonVariant;
  size?: PixelButtonSize;
  loading?: boolean;
  pixelFont?: boolean;
  fullWidth?: boolean;
}

const VARIANT_CLASSES: Record<PixelButtonVariant, string> = {
  primary:
    'bg-[#4C7EFF] text-white border border-[#6E97FF]/50 shadow-[inset_0_1px_0_rgba(255,255,255,0.22),0_4px_14px_-4px_rgba(76,126,255,0.45)] hover:bg-[#5E8BFF] hover:shadow-[inset_0_1px_0_rgba(255,255,255,0.28),0_6px_18px_-4px_rgba(76,126,255,0.55)]',
  emerald:
    'bg-[#2ECC8F] text-[#0E1713] border border-[#56DCA8]/50 shadow-[inset_0_1px_0_rgba(255,255,255,0.3),0_4px_14px_-4px_rgba(46,204,143,0.4)] hover:bg-[#3FD89D]',
  purple:
    'bg-[#A47CF3] text-[#110D1B] border border-[#BCA0F8]/50 shadow-[inset_0_1px_0_rgba(255,255,255,0.28),0_4px_14px_-4px_rgba(164,124,243,0.4)] hover:bg-[#B390F6]',
  secondary:
    'bg-[#22252B] text-[#F0F2F5] border border-white/[0.1] shadow-[inset_0_1px_0_rgba(255,255,255,0.05)] hover:bg-[#2A2E36] hover:border-white/[0.18]',
  danger:
    'bg-[#F05A5A]/15 text-[#FF8080] border border-[#F05A5A]/35 hover:bg-[#F05A5A] hover:text-white hover:border-[#F05A5A]',
  ghost:
    'bg-transparent text-[#98A0AD] border border-transparent hover:bg-white/[0.06] hover:text-[#F0F2F5]',
};

const SIZE_CLASSES: Record<PixelButtonSize, string> = {
  sm: 'h-8 px-3 text-xs gap-1.5 rounded-lg',
  md: 'h-10 px-4 text-sm gap-2 rounded-lg',
  lg: 'h-11 px-5 text-sm gap-2 rounded-xl',
};

export const PixelButton = React.forwardRef<HTMLButtonElement, PixelButtonProps>(
  function PixelButton(
    {
      variant = 'primary',
      size = 'md',
      loading = false,
      pixelFont = false,
      fullWidth = false,
      disabled,
      className,
      children,
      type = 'button',
      ...props
    },
    ref,
  ) {
    const isDisabled = disabled || loading;

    return (
      <button
        ref={ref}
        type={type}
        disabled={isDisabled}
        aria-busy={loading || undefined}
        className={cn(
          'inline-flex items-center justify-center font-medium transition-all duration-200 ease-out cursor-pointer select-none',
          'active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4C7EFF]',
          'disabled:opacity-45 disabled:cursor-not-allowed disabled:active:scale-100',
          VARIANT_CLASSES[variant],
          SIZE_CLASSES[size],
          pixelFont && 'font-display font-semibold tracking-[-0.01em]',
          fullWidth && 'w-full',
          className,
        )}
        {...props}
      >
        {loading ? (
          <>
            <span
              className="inline-block h-3.5 w-3.5 animate-spin rounded-full border-2 border-current border-t-transparent"
              aria-hidden="true"
            />
            <span>Carregando...</span>
          </>
        ) : (
          children
        )}
      </button>
    );
  },
);
