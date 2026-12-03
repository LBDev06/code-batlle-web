'use client';

import React from 'react';
import type { BattlePlayerBrief, Difficulty, UserProfile } from '@/types';
import { DIFFICULTY_CONFIG, getRankTier } from '@/domain';
import {
  PixelBadge,
  PixelButton,
  PixelIcon,
  PixelModal,
  UserAvatar,
} from '@/components/ui';

interface QueueMatchModalProps {
  open: boolean;
  user: UserProfile;
  selectedDifficulty: Difficulty;
  queueSeconds: number;
  matchedOpponent: BattlePlayerBrief | null;
  onCancel: () => void;
}

export function QueueMatchModal({
  open,
  user,
  selectedDifficulty,
  queueSeconds,
  matchedOpponent,
  onCancel,
}: QueueMatchModalProps) {
  const diffMeta = DIFFICULTY_CONFIG[selectedDifficulty];
  const userTier = getRankTier(user.elo);
  const opponentTier = matchedOpponent ? getRankTier(matchedOpponent.elo) : null;
  const searchMinElo = Math.max(100, user.elo - 120);
  const searchMaxElo = user.elo + 120;

  return (
    <PixelModal
      open={open}
      onClose={matchedOpponent ? undefined : onCancel}
      closeable={!matchedOpponent}
      title={
        matchedOpponent ? 'Oponente encontrado' : 'Buscando adversário...'
      }
      description={
        matchedOpponent
          ? 'Preparando a arena 1v1 sincronizada.'
          : `Fila ranqueada no nível ${diffMeta.label} (${diffMeta.rankedDurationMinutes}m)`
      }
    >
      {matchedOpponent && opponentTier ? (
        <div className="animate-tab-in space-y-5">
          <div className="relative overflow-hidden rounded-2xl border border-[#2ECC8F]/35 bg-[#121619] p-5">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#4C7EFF]/10 via-transparent to-[#A47CF3]/10"
            />
            <div className="relative grid grid-cols-[1fr_auto_1fr] items-center gap-3">
              <div className="flex flex-col items-center text-center">
                <UserAvatar
                  avatarId={user.avatarId}
                  avatarUrl={user.avatarUrl}
                  username={user.username}
                  size="lg"
                  tone="primary"
                />
                <p className="mt-2.5 truncate max-w-full font-display text-sm font-semibold text-[#F0F2F5]">
                  {user.username}
                </p>
                <p className="font-mono text-xs text-[#7CA3FF] tabular-nums">
                  {user.elo} ELO
                </p>
                <PixelBadge
                  variant={userTier.badgeVariant}
                  className="mt-1.5 text-[11px]"
                >
                  {userTier.label}
                </PixelBadge>
              </div>

              <span className="flex h-9 w-9 items-center justify-center rounded-full border border-white/[0.12] bg-[#181B22] font-display text-xs font-semibold text-[#F3C873]">
                VS
              </span>

              <div className="flex flex-col items-center text-center">
                <UserAvatar
                  avatarId={matchedOpponent.avatarId}
                  avatarUrl={matchedOpponent.avatarUrl}
                  username={matchedOpponent.username}
                  size="lg"
                  tone="opponent"
                />
                <p className="mt-2.5 truncate max-w-full font-display text-sm font-semibold text-[#F0F2F5]">
                  {matchedOpponent.username}
                </p>
                <p className="font-mono text-xs text-[#BEA0F9] tabular-nums">
                  {matchedOpponent.elo} ELO
                </p>
                <PixelBadge
                  variant={opponentTier.badgeVariant}
                  className="mt-1.5 text-[11px]"
                >
                  {opponentTier.label}
                </PixelBadge>
              </div>
            </div>
          </div>

          <p
            role="status"
            className="flex items-center justify-center gap-2 text-center text-xs font-medium text-[#48DCA3]"
          >
            <span className="h-1.5 w-1.5 rounded-full bg-[#2ECC8F] animate-soft-breathe" />
            Entrando na arena...
          </p>
        </div>
      ) : (
        <div className="space-y-5">
          <div className="relative flex flex-col items-center justify-center gap-4 overflow-hidden rounded-2xl border border-white/[0.08] bg-[#111318] py-8 px-4">
            {/* Radar Core */}
            <div className="relative flex h-20 w-20 items-center justify-center">
              <span
                aria-hidden="true"
                className="animate-radar-ring absolute inset-0 rounded-full border border-[#4C7EFF]/55"
              />
              <span
                aria-hidden="true"
                className="animate-radar-sweep absolute inset-1 rounded-full bg-[conic-gradient(from_0deg,transparent_0deg,transparent_270deg,rgba(76,126,255,0.32)_360deg)]"
              />
              <span className="relative flex h-12 w-12 items-center justify-center rounded-full border border-[#4C7EFF]/45 bg-[#161B26] text-[#7CA3FF]">
                <PixelIcon name="swords" size={20} />
              </span>
            </div>

            <div className="text-center">
              <p className="font-mono text-3xl font-semibold tracking-tight text-[#F0F2F5] tabular-nums">
                {String(Math.floor(queueSeconds / 60)).padStart(2, '0')}:
                {String(queueSeconds % 60).padStart(2, '0')}
              </p>
              <p className="mt-1 text-xs text-[#98A0AD]">
                Procurando oponente próximo de{' '}
                <span className="font-mono text-[#F0F2F5] tabular-nums">
                  {user.elo}
                </span>{' '}
                ELO
              </p>
              <p className="mt-0.5 font-mono text-[11px] text-[#666F7D] tabular-nums">
                Janela inicial: {searchMinElo} – {searchMaxElo} ELO
              </p>
            </div>
          </div>

          <PixelButton variant="danger" fullWidth onClick={onCancel}>
            Cancelar Busca
          </PixelButton>
        </div>
      )}
    </PixelModal>
  );
}
