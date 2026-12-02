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
    'bg-[#38BDF8] text-[#0B0D14] border-2 border-[#7DD3FC] pixel-shadow-cyan hover:bg-[#7DD3FC] active:translate-x-[2px] active:translate-y-[2px] active:shadow-none',
  emerald:
    'bg-[#22C55E] text-[#0B0D14] border-2 border-[#4ADE80] pixel-shadow-emerald hover:bg-[#4ADE80] active:translate-x-[2px] active:translate-y-[2px] active:shadow-none',
  purple:
    'bg-[#A855F7] text-[#F1F5F9] border-2 border-[#C084FC] pixel-shadow-purple hover:bg-[#C084FC] hover:text-[#0B0D14] active:translate-x-[2px] active:translate-y-[2px] active:shadow-none',
  secondary:
    'bg-[#1A2030] text-[#F1F5F9] border-2 border-[#2A3248] pixel-shadow-sm hover:border-[#38BDF8] hover:text-[#38BDF8] active:translate-x-[1px] active:translate-y-[1px] active:shadow-none',
  danger:
    'bg-[#EF4444] text-[#F1F5F9] border-2 border-[#F87171] pixel-shadow-red hover:bg-[#F87171] hover:text-[#0B0D14] active:translate-x-[2px] active:translate-y-[2px] active:shadow-none',
  ghost:
    'bg-transparent text-[#94A3B8] border-2 border-transparent hover:border-[#2A3248] hover:bg-[#131722] hover:text-[#F1F5F9]',
};

const SIZE_CLASSES: Record<PixelButtonSize, string> = {
  sm: 'px-3 py-1.5 text-xs gap-1.5',
  md: 'px-4 py-2.5 text-sm gap-2',
  lg: 'px-6 py-3 text-base gap-2.5',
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
          'inline-flex items-center justify-center rounded-none font-semibold tracking-wide transition-colors cursor-pointer select-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#38BDF8]',
          'disabled:opacity-50 disabled:cursor-not-allowed disabled:translate-x-0 disabled:translate-y-0',
          VARIANT_CLASSES[variant],
          SIZE_CLASSES[size],
          pixelFont && 'font-pixel uppercase tracking-wider',
          fullWidth && 'w-full',
          className,
        )}
        {...props}
      >
        {loading ? (
          <>
            <span
              className="inline-block h-3.5 w-3.5 animate-spin border-2 border-current border-t-transparent"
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
