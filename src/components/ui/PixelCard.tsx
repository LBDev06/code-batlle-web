import React from 'react';
import { cn } from './cn';

export type PixelCardVariant = 'default' | 'elevated' | 'highlight' | 'danger';

export interface PixelCardProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: PixelCardVariant;
  noPadding?: boolean;
}

const VARIANT_CLASSES: Record<PixelCardVariant, string> = {
  default:
    'bg-[#1A1C20] border border-white/[0.08] shadow-[inset_0_1px_0_rgba(255,255,255,0.04)]',
  elevated:
    'bg-[#1F2228] border border-white/[0.11] shadow-[inset_0_1px_0_rgba(255,255,255,0.06),0_16px_40px_-20px_rgba(0,0,0,0.6)]',
  highlight:
    'bg-[#1A1D24] border border-[#4C7EFF]/30 shadow-[inset_0_1px_0_rgba(76,126,255,0.14),0_16px_40px_-24px_rgba(76,126,255,0.22)]',
  danger:
    'bg-[#1D1719] border border-[#F05A5A]/35 shadow-[inset_0_1px_0_rgba(240,90,90,0.12)]',
};

export function PixelCard({
  variant = 'default',
  noPadding = false,
  className,
  children,
  ...props
}: PixelCardProps) {
  return (
    <div
      className={cn(
        'rounded-2xl transition-colors duration-200',
        VARIANT_CLASSES[variant],
        !noPadding && 'p-6',
        className,
      )}
      {...props}
    >
      {children}
    </div>
  );
}
