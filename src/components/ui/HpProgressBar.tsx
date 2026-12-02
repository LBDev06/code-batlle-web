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
  emerald: 'bg-[#2ECC8F] shadow-[0_0_8px_rgba(46,204,143,0.35)]',
  cyan: 'bg-[#4C7EFF] shadow-[0_0_8px_rgba(76,126,255,0.35)]',
  purple: 'bg-[#A47CF3] shadow-[0_0_8px_rgba(164,124,243,0.35)]',
  amber: 'bg-[#EAB34B] shadow-[0_0_8px_rgba(234,179,75,0.35)]',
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
    <div className={cn('flex flex-col gap-1.5', className)}>
      <div className="flex items-center justify-between gap-2 text-xs">
        <span className="truncate text-[#98A0AD]">{label}</span>
        <span
          className={cn(
            'font-mono text-[11px] font-medium tabular-nums transition-colors duration-300',
            isComplete ? 'text-[#48DCA3]' : 'text-[#F0F2F5]',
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
          'grid gap-1 rounded-full bg-white/[0.05] p-0.5',
          compact ? 'h-2' : 'h-2.5',
        )}
        style={{
          gridTemplateColumns: `repeat(${segmentCount}, minmax(0, 1fr))`,
        }}
      >
        {Array.from({ length: segmentCount }).map((_, index) => {
          const isFilled = index < filledSegments;
          return (
            <div
              key={index}
              data-filled={isFilled ? 'true' : 'false'}
              className={cn(
                'h-full rounded-full transition-all duration-300 ease-out',
                isFilled ? TONE_FILL[activeTone] : 'bg-white/[0.06]',
              )}
            />
          );
        })}
      </div>
    </div>
  );
}
