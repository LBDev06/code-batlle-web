import React from 'react';
import { cn } from './cn';

export type HpBarTone = 'emerald' | 'cyan' | 'purple' | 'amber';

export interface HpProgressBarProps {
  passed: number;
  total: number;
  label?: string;
  tone?: HpBarTone;
  className?: string;
  compact?: boolean;
}

const TONE_FILL: Record<HpBarTone, string> = {
  emerald: 'bg-[#22C55E] border-[#4ADE80]',
  cyan: 'bg-[#38BDF8] border-[#7DD3FC]',
  purple: 'bg-[#A855F7] border-[#C084FC]',
  amber: 'bg-[#F59E0B] border-[#FBBF24]',
};

export function HpProgressBar({
  passed,
  total,
  label = 'Progresso de testes',
  tone = 'emerald',
  className,
  compact = false,
}: HpProgressBarProps) {
  const safeTotal = Math.max(1, total);
  const clampedPassed = Math.max(0, Math.min(passed, safeTotal));
  const segmentCount = Math.min(safeTotal, 10);
  const filledSegments = Math.round((clampedPassed / safeTotal) * segmentCount);
  const isComplete = clampedPassed === safeTotal && total > 0;
  const activeTone: HpBarTone = isComplete ? 'emerald' : tone;

  return (
    <div className={cn('flex flex-col gap-1', className)}>
      <div className="flex items-center justify-between gap-2 text-xs">
        <span className="truncate text-[#94A3B8]">{label}</span>
        <span
          className={cn(
            'font-pixel text-[11px]',
            isComplete ? 'text-[#4ADE80]' : 'text-[#F1F5F9]',
          )}
        >
          {clampedPassed} / {total}
        </span>
      </div>
      <div
        role="progressbar"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={total}
        aria-valuenow={clampedPassed}
        className={cn(
          'grid gap-0.5 bg-[#0B0D14] p-0.5 border border-[#2A3248]',
          compact ? 'h-3' : 'h-4',
        )}
        style={{ gridTemplateColumns: `repeat(${segmentCount}, minmax(0, 1fr))` }}
      >
        {Array.from({ length: segmentCount }).map((_, index) => {
          const isFilled = index < filledSegments;
          return (
            <div
              key={index}
              data-filled={isFilled ? 'true' : 'false'}
              className={cn(
                'h-full border transition-colors duration-200',
                isFilled
                  ? TONE_FILL[activeTone]
                  : 'bg-[#1A2030] border-[#2A3248]/60',
              )}
            />
          );
        })}
      </div>
    </div>
  );
}
