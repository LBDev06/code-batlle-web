import React from 'react';
import { cn } from './cn';

export type PixelBadgeVariant =
  | 'neutral'
  | 'emerald'
  | 'cyan'
  | 'purple'
  | 'amber'
  | 'red';

export interface PixelBadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: PixelBadgeVariant;
  pixelFont?: boolean;
}

const VARIANT_CLASSES: Record<PixelBadgeVariant, string> = {
  neutral: 'bg-[#1A2030] text-[#94A3B8] border-[#2A3248]',
  emerald: 'bg-[#22C55E]/15 text-[#4ADE80] border-[#22C55E]/60',
  cyan: 'bg-[#38BDF8]/15 text-[#38BDF8] border-[#38BDF8]/60',
  purple: 'bg-[#A855F7]/15 text-[#C084FC] border-[#A855F7]/60',
  amber: 'bg-[#F59E0B]/15 text-[#FBBF24] border-[#F59E0B]/60',
  red: 'bg-[#EF4444]/15 text-[#F87171] border-[#EF4444]/60',
};

export function PixelBadge({
  variant = 'neutral',
  pixelFont = true,
  className,
  children,
  ...props
}: PixelBadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-none border px-2 py-0.5 text-[11px] font-medium uppercase tracking-wider',
        VARIANT_CLASSES[variant],
        pixelFont && 'font-pixel',
        className,
      )}
      {...props}
    >
      {children}
    </span>
  );
}
