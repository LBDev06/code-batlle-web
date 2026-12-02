'use client';

import React from 'react';
import type { BattleReconnectCountdownEvent } from '@/types';
import { PixelBadge, PixelButton, PixelCard, PixelIcon } from '@/components/ui';

export interface ReconnectOverlayProps {
  reconnectState: BattleReconnectCountdownEvent | null;
  currentUserId: string;
  opponentName: string;
  onSimulateReconnect?: () => void;
}

export function ReconnectOverlay({
  reconnectState,
  currentUserId,
  opponentName,
  onSimulateReconnect,
}: ReconnectOverlayProps) {
  if (!reconnectState || reconnectState.cancelled) return null;

  const isSelfDisconnected =
    reconnectState.disconnectedUserId === currentUserId;

  return (
    <div
      role="alertdialog"
      aria-modal="true"
      aria-label="Janela de reconexão de 60 segundos"
      className="animate-modal-backdrop fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-md"
    >
      <PixelCard
        variant="danger"
        className="animate-modal-panel w-full max-w-md space-y-5 text-center"
      >
        <div className="flex justify-center">
          <span className="flex h-12 w-12 items-center justify-center rounded-full border border-[#F05A5A]/35 bg-[#F05A5A]/15 text-[#FF8585]">
            <PixelIcon name="wifi-off" size={22} />
          </span>
        </div>

        <PixelBadge variant="red">Conexão interrompida</PixelBadge>

        <h2 className="font-display text-xl font-semibold tracking-tight text-[#F0F2F5]">
          {isSelfDisconnected
            ? 'Reconectando à arena...'
            : `${opponentName} desconectou`}
        </h2>

        <p className="text-sm leading-relaxed text-[#98A0AD]">
          {isSelfDisconnected
            ? 'Sua conexão caiu. Se não reconectar dentro da janela de tolerância, você perderá por W.O.'
            : 'Aguardando reconexão do adversário. Caso o tempo zere, você vencerá automaticamente por W.O.'}
        </p>

        <div className="rounded-xl border border-[#F05A5A]/30 bg-[#131416] py-4">
          <p className="text-xs text-[#98A0AD]">
            Tempo restante antes de W.O.
          </p>
          <p className="mt-1 font-mono text-3xl font-semibold text-[#FF8585] tabular-nums">
            {reconnectState.remainingSeconds}s
          </p>
        </div>

        {onSimulateReconnect && (
          <PixelButton
            variant="emerald"
            fullWidth
            onClick={onSimulateReconnect}
          >
            Reconectar Agora (Simulação)
          </PixelButton>
        )}
      </PixelCard>
    </div>
  );
}
