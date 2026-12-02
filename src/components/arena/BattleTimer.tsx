'use client';

import React from 'react';
import { formatCountdown } from '@/domain';
import { useBattleTimer } from '@/hooks/useBattleTimer';
import { PixelIcon, cn } from '@/components/ui';

export interface BattleTimerProps {
  endsAt: string | null;
  onTimeout?: () => void;
  paused?: boolean;
}

/**
 * Componente isolado do temporizador regressivo.
 * Atualiza a cada segundo sem provocar re-render do Monaco Editor.
 */
export const BattleTimer = React.memo(function BattleTimer({
  endsAt,
  onTimeout,
  paused = false,
}: BattleTimerProps) {
  const { remainingSeconds, isAlert } = useBattleTimer(
    endsAt,
    onTimeout,
    paused,
  );

  return (
    <div
      role="timer"
      aria-live={isAlert ? 'assertive' : 'off'}
      aria-label={`Tempo restante: ${formatCountdown(remainingSeconds)}`}
      data-alert={isAlert ? 'true' : 'false'}
      className={cn(
        'inline-flex items-center gap-2 rounded-full border px-3.5 py-1 font-mono text-sm font-semibold tracking-tight tabular-nums transition-all duration-300',
        isAlert
          ? 'border-[#F05A5A]/70 bg-[#F05A5A]/15 text-[#FF8585] animate-timer-alert'
          : 'border-white/[0.1] bg-[#131416] text-[#F0F2F5]',
      )}
    >
      <PixelIcon
        name="clock"
        size={14}
        className={isAlert ? 'text-[#FF8585]' : 'text-[#7CA3FF]'}
      />
      <span>{formatCountdown(remainingSeconds)}</span>
    </div>
  );
});
