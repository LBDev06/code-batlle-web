import React from 'react';
import { cn } from './cn';

export type PixelCardVariant = 'default' | 'elevated' | 'highlight' | 'danger';

export interface PixelCardProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: PixelCardVariant;
  noPadding?: boolean;
}

const VARIANT_CLASSES: Record<PixelCardVariant, string> = {
  default: 'bg-[#131722] border-2 border-[#2A3248] pixel-shadow',
  elevated: 'bg-[#1A2030] border-2 border-[#3D4966] pixel-shadow',
  highlight: 'bg-[#131722] border-2 border-[#38BDF8]/70 pixel-shadow',
  danger: 'bg-[#131722] border-2 border-[#EF4444]/80 pixel-shadow',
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
        'rounded-none',
        VARIANT_CLASSES[variant],
        !noPadding && 'p-5',
        className,
      )}
      {...props}
    >
      {children}
    </div>
  );
}
