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
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#05060A]/80 p-4 backdrop-blur-[2px]"
    >
      <PixelCard variant="danger" className="w-full max-w-md space-y-4 text-center">
        <div className="flex justify-center">
          <span className="flex h-12 w-12 items-center justify-center border-2 border-[#EF4444] bg-[#EF4444]/15 text-[#F87171]">
            <PixelIcon name="wifi-off" size={24} />
          </span>
        </div>

        <PixelBadge variant="red">CONEXÃO INTERROMPIDA</PixelBadge>

        <h2 className="font-pixel text-lg text-[#F1F5F9]">
          {isSelfDisconnected
            ? 'RECONECTANDO À ARENA...'
            : `${opponentName.toUpperCase()} DESCONECTOU`}
        </h2>

        <p className="text-sm text-[#94A3B8]">
          {isSelfDisconnected
            ? 'Sua conexão caiu. Se não reconectar dentro da janela de tolerância, você perderá por W.O.'
            : 'Aguardando reconexão do adversário. Caso o tempo zere, você vencerá automaticamente por W.O.'}
        </p>

        <div className="border-2 border-[#EF4444] bg-[#0B0D14] py-4">
          <p className="text-[11px] uppercase tracking-wider text-[#94A3B8]">
            Tempo restante antes de W.O.
          </p>
          <p className="mt-1 font-pixel text-3xl text-[#F87171]">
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
