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
  neutral: 'bg-white/[0.06] text-[#98A0AD] border-white/[0.08]',
  emerald: 'bg-[#2ECC8F]/12 text-[#48DCA3] border-[#2ECC8F]/25',
  cyan: 'bg-[#4C7EFF]/12 text-[#7CA3FF] border-[#4C7EFF]/25',
  purple: 'bg-[#A47CF3]/12 text-[#BEA0F9] border-[#A47CF3]/25',
  amber: 'bg-[#EAB34B]/12 text-[#F3C873] border-[#EAB34B]/25',
  red: 'bg-[#F05A5A]/12 text-[#FF8585] border-[#F05A5A]/25',
};

export function PixelBadge({
  variant = 'neutral',
  pixelFont: _pixelFont,
  className,
  children,
  ...props
}: PixelBadgeProps) {
  void _pixelFont;

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium tracking-[-0.005em]',
        VARIANT_CLASSES[variant],
        className,
      )}
      {...props}
    >
      {children}
    </span>
  );
}
