'use client';

import React from 'react';
import type {
  BattlePlayerBrief,
  Difficulty,
  EmoteId,
  MatchMode,
  OpponentStatus,
} from '@/types';
import { AVATARS, DIFFICULTY_CONFIG, EMOTES } from '@/domain';
import type { ActiveFloatingEmote } from '@/hooks/useBattleSession';
import {
  HpProgressBar,
  PixelBadge,
  PixelButton,
  PixelIcon,
  type PixelBadgeVariant,
} from '@/components/ui';
import { BattleTimer } from './BattleTimer';
import { EmoteTray } from './EmoteTray';

const OPPONENT_STATUS_META: Record<
  OpponentStatus,
  { label: string; variant: PixelBadgeVariant }
> = {
  IDLE: { label: 'Ocioso', variant: 'neutral' },
  TYPING: { label: 'Digitando...', variant: 'cyan' },
  RUNNING: { label: 'Testando...', variant: 'amber' },
  SUBMITTING: { label: 'Enviando...', variant: 'purple' },
  DISCONNECTED: { label: 'Desconectado', variant: 'red' },
};

export interface BattleHUDProps {
  mode: MatchMode;
  difficulty: Difficulty;
  endsAt: string | null;
  currentUser: BattlePlayerBrief;
  opponent: BattlePlayerBrief | null;
  userPassed: number;
  opponentPassed: number;
  totalTests: number;
  opponentStatus: OpponentStatus;
  floatingEmotes: ActiveFloatingEmote[];
  emoteCooldownUntil: number;
  showMockControls?: boolean;
  isFinished?: boolean;
  onSendEmote: (emoteId: EmoteId) => void;
  onTimeout: () => void;
  onRequestForfeit: () => void;
  onSimulateDisconnect?: () => void;
}

export function BattleHUD({
  mode,
  difficulty,
  endsAt,
  currentUser,
  opponent,
  userPassed,
  opponentPassed,
  totalTests,
  opponentStatus,
  floatingEmotes,
  emoteCooldownUntil,
  showMockControls = false,
  isFinished = false,
  onSendEmote,
  onTimeout,
  onRequestForfeit,
  onSimulateDisconnect,
}: BattleHUDProps) {
  const userAvatar =
    AVATARS.find((a) => a.id === currentUser.avatarId) ?? AVATARS[0]!;
  const opponentAvatar = opponent
    ? (AVATARS.find((a) => a.id === opponent.avatarId) ?? AVATARS[2]!)
    : AVATARS[2]!;
  const statusMeta = OPPONENT_STATUS_META[opponentStatus];
  const diffMeta = DIFFICULTY_CONFIG[difficulty];

  return (
    <header className="relative border-b-2 border-[#2A3248] bg-[#131722] px-3 py-2.5 sm:px-4">
      {/* Floating pixel emotes overlay */}
      <div
        aria-live="polite"
        className="pointer-events-none fixed right-6 top-24 z-40 flex flex-col items-end gap-2"
      >
        {floatingEmotes.map((item) => {
          const def = EMOTES.find((e) => e.id === item.emoteId);
          return (
            <div
              key={item.id}
              className="animate-emote-float flex items-center gap-2 border-2 border-[#38BDF8] bg-[#131722] px-3 py-1.5 pixel-shadow-sm"
            >
              <span className="font-pixel text-xs text-[#F1F5F9]">
                {def?.symbol ?? item.emoteId}
              </span>
              <span className="text-xs text-[#94A3B8]">{item.senderName}</span>
            </div>
          );
        })}
      </div>

      <div className="mx-auto grid max-w-[1600px] items-center gap-3 lg:grid-cols-12">
        {/* Player 1 (You) */}
        <div className="flex items-center gap-3 lg:col-span-4">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center border-2 border-[#38BDF8] bg-[#0B0D14] text-base">
            <span aria-hidden="true">{userAvatar.glyph}</span>
          </div>
          <div className="min-w-0 flex-1">
            <div className="mb-0.5 flex items-center gap-2">
              <span className="truncate text-xs font-semibold text-[#38BDF8]">
                {currentUser.username} (Você)
              </span>
              <span className="font-mono text-[11px] text-[#64748B]">
                {currentUser.elo}
              </span>
            </div>
            <HpProgressBar
              passed={userPassed}
              total={Math.max(1, totalTests)}
              label="Seus testes"
              tone="cyan"
              compact
            />
          </div>
        </div>

        {/* Center Timer + Mode + Emotes */}
        <div className="flex flex-wrap items-center justify-center gap-2.5 lg:col-span-4">
          <div className="flex flex-col items-center gap-1">
            <div className="flex items-center gap-1.5">
              <PixelBadge variant={mode === 'RANKED' ? 'cyan' : 'purple'}>
                {mode === 'RANKED' ? 'Ranqueada' : 'Privada'}
              </PixelBadge>
              <PixelBadge variant={diffMeta.badgeVariant}>
                {diffMeta.label}
              </PixelBadge>
            </div>
            <BattleTimer
              endsAt={endsAt}
              onTimeout={onTimeout}
              paused={isFinished}
            />
          </div>

          <EmoteTray
            cooldownUntil={emoteCooldownUntil}
            onSendEmote={onSendEmote}
            disabled={isFinished}
          />
        </div>

        {/* Player 2 (Opponent) + Actions */}
        <div className="flex items-center gap-3 lg:col-span-4">
          <div className="min-w-0 flex-1">
            <div className="mb-0.5 flex items-center justify-between gap-2">
              <span className="truncate text-xs font-semibold text-[#C084FC]">
                {opponent?.username ?? 'Oponente'}
              </span>
              <PixelBadge variant={statusMeta.variant} pixelFont={false}>
                {statusMeta.label}
              </PixelBadge>
            </div>
            <HpProgressBar
              passed={opponentPassed}
              total={Math.max(1, totalTests)}
              label="Oponente"
              tone="purple"
              compact
            />
          </div>

          <div className="flex h-9 w-9 shrink-0 items-center justify-center border-2 border-[#A855F7] bg-[#0B0D14] text-base">
            <span aria-hidden="true">{opponentAvatar.glyph}</span>
          </div>

          <div className="flex shrink-0 items-center gap-1.5">
            {showMockControls && onSimulateDisconnect && !isFinished && (
              <PixelButton
                variant="secondary"
                size="sm"
                title="Simular desconexão do adversário (janela de 60s)"
                onClick={onSimulateDisconnect}
              >
                <PixelIcon name="wifi-off" size={13} />
                <span className="hidden xl:inline">Queda 60s</span>
              </PixelButton>
            )}
            <PixelButton
              variant="danger"
              size="sm"
              disabled={isFinished}
              onClick={onRequestForfeit}
            >
              <PixelIcon name="flag" size={13} />
              Desistir
            </PixelButton>
          </div>
        </div>
      </div>
    </header>
  );
}
