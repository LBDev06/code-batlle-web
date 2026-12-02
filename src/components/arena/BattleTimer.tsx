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
        'inline-flex items-center gap-2 border-2 px-3 py-1.5 font-pixel text-base tracking-wider transition-colors',
        isAlert
          ? 'border-[#EF4444] bg-[#EF4444]/15 text-[#F87171] animate-pixel-alert'
          : 'border-[#3D4966] bg-[#0B0D14] text-[#F1F5F9]',
      )}
    >
      <PixelIcon
        name="clock"
        size={15}
        className={isAlert ? 'text-[#F87171]' : 'text-[#38BDF8]'}
      />
      <span>{formatCountdown(remainingSeconds)}</span>
    </div>
  );
});
