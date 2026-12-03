'use client';

import React from 'react';
import Link from 'next/link';
import type { MatchHistoryItem, UserProfile } from '@/types';
import { getLanguageDefinition, getRankTierProgress } from '@/domain';
import {
  PixelBadge,
  PixelButton,
  PixelIcon,
  UserAvatar,
  cn,
} from '@/components/ui';

interface CompetitorPulseRailProps {
  user: UserProfile;
  leaderboardRank: number | null;
  recentMatches?: MatchHistoryItem[];
}

export function CompetitorPulseRail({
  user,
  leaderboardRank,
  recentMatches = [],
}: CompetitorPulseRailProps) {
  const rankProgress = getRankTierProgress(user.elo);
  const favoriteLanguage = user.favoriteLanguage
    ? getLanguageDefinition(user.favoriteLanguage)
    : null;
  const { wins, losses, draws, totalMatches, winRate, currentWinStreak, bestWinStreak } =
    user.stats;

  const safeTotal = Math.max(1, totalMatches);
  const winWidth = totalMatches > 0 ? (wins / safeTotal) * 100 : 0;
  const drawWidth = totalMatches > 0 ? (draws / safeTotal) * 100 : 0;
  const lossWidth = totalMatches > 0 ? (losses / safeTotal) * 100 : 0;

  return (
    <aside
      aria-label="Resumo do competidor"
      className="flex h-full flex-col justify-between gap-6 rounded-3xl border border-white/[0.08] bg-[#16181D] p-6 sm:p-7"
    >
      {/* Competitor Identity */}
      <div className="space-y-5">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3.5">
            <div className="relative">
              <UserAvatar
                avatarId={user.avatarId}
                avatarUrl={user.avatarUrl}
                username={user.username}
                size="lg"
                tone="primary"
                className="ring-4 ring-[#4C7EFF]/12"
              />
              <span
                aria-hidden="true"
                className="absolute -bottom-0.5 -right-0.5 h-3.5 w-3.5 rounded-full border-2 border-[#16181D] bg-[#2ECC8F]"
              />
            </div>

            <div className="min-w-0">
              <h1 className="truncate font-display text-2xl font-semibold tracking-tight text-[#F0F2F5]">
                Olá, {user.username}
              </h1>
              <div className="mt-1 flex flex-wrap items-center gap-2">
                <PixelBadge variant={rankProgress.currentTier.badgeVariant}>
                  {rankProgress.currentTier.label}
                </PixelBadge>
                {leaderboardRank !== null && (
                  <span className="font-mono text-xs font-medium text-[#98A0AD] tabular-nums">
                    #{leaderboardRank} no ranking
                  </span>
                )}
              </div>
            </div>
          </div>

          {currentWinStreak > 0 && (
            <div
              title="Sequência atual de vitórias"
              className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-[#EAB34B]/30 bg-[#EAB34B]/12 px-2.5 py-1 text-xs font-medium text-[#F3C873]"
            >
              <PixelIcon name="flame" size={13} />
              <span className="font-mono tabular-nums">{currentWinStreak}</span>
            </div>
          )}
        </div>

        {/* ELO & Rank Ascent */}
        <div className="rounded-2xl border border-white/[0.07] bg-[#111318] p-4">
          <div className="flex items-baseline justify-between gap-3">
            <div>
              <span className="text-xs text-[#666F7D]">ELO atual</span>
              <div className="mt-0.5 flex items-baseline gap-2">
                <span className="font-mono text-3xl font-semibold tracking-tight text-[#F0F2F5] tabular-nums">
                  {user.elo}
                </span>
                <span className="text-xs font-medium text-[#7CA3FF]">pts</span>
              </div>
            </div>

            {rankProgress.nextTier ? (
              <div className="text-right">
                <span className="text-xs text-[#666F7D]">Próxima faixa</span>
                <p className="mt-0.5 text-xs font-medium text-[#F0F2F5]">
                  {rankProgress.nextTier.label}
                </p>
              </div>
            ) : (
              <div className="text-right">
                <span className="text-xs text-[#666F7D]">Topo alcançado</span>
                <p className="mt-0.5 text-xs font-medium text-[#BEA0F9]">
                  Faixa máxima
                </p>
              </div>
            )}
          </div>

          {/* Ascent Bar */}
          <div className="mt-3.5 space-y-1.5">
            <div
              role="progressbar"
              aria-label="Progresso para a próxima faixa de ELO"
              aria-valuenow={rankProgress.progressPercent}
              aria-valuemin={0}
              aria-valuemax={100}
              className="h-2 w-full overflow-hidden rounded-full bg-white/[0.07]"
            >
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#4C7EFF] to-[#48DCA3] transition-all duration-500 ease-out"
                style={{ width: `${Math.max(4, rankProgress.progressPercent)}%` }}
              />
            </div>
            <div className="flex items-center justify-between text-[11px] text-[#666F7D]">
              <span className="font-mono tabular-nums">
                {rankProgress.progressPercent}% da faixa
              </span>
              {rankProgress.nextTier ? (
                <span className="font-mono text-[#98A0AD] tabular-nums">
                  Faltam {rankProgress.eloToNextTier} ELO
                </span>
              ) : (
                <span className="text-[#BEA0F9]">Elite da temporada</span>
              )}
            </div>
          </div>
        </div>

        {/* Open Hairline Telemetry Row */}
        <div className="space-y-3">
          <dl className="grid grid-cols-3 divide-x divide-white/[0.07]">
            <div className="pr-3">
              <dt className="text-xs text-[#666F7D]">Placar</dt>
              <dd className="mt-1 whitespace-nowrap font-mono text-xs font-medium text-[#F0F2F5] tabular-nums sm:text-sm">
                {wins}V / {losses}D / {draws}E
              </dd>
            </div>
            <div className="px-3">
              <dt className="text-xs text-[#666F7D]">Vitórias</dt>
              <dd className="mt-1 whitespace-nowrap font-mono text-sm font-medium text-[#48DCA3] tabular-nums">
                {winRate}%
              </dd>
            </div>
            <div className="pl-3">
              <dt className="text-xs text-[#666F7D]">Recorde</dt>
              <dd className="mt-1 whitespace-nowrap font-mono text-sm font-medium text-[#F3C873] tabular-nums">
                {bestWinStreak} seguidas
              </dd>
            </div>
          </dl>

          {/* Proportional W / D / L Razor Bar */}
          {totalMatches > 0 && (
            <div
              aria-hidden="true"
              className="flex h-1.5 w-full overflow-hidden rounded-full bg-white/[0.06]"
            >
              <span
                className="h-full bg-[#2ECC8F]"
                style={{ width: `${winWidth}%` }}
              />
              <span
                className="h-full bg-[#666F7D]"
                style={{ width: `${drawWidth}%` }}
              />
              <span
                className="h-full bg-[#F05A5A]/80"
                style={{ width: `${lossWidth}%` }}
              />
            </div>
          )}
        </div>

        {/* Recent Form & Main Stack */}
        {(recentMatches.length > 0 || favoriteLanguage) && (
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.06] pt-4 text-xs">
            {recentMatches.length > 0 && (
              <div className="flex items-center gap-2">
                <span className="text-[#666F7D]">Forma recente</span>
                <div className="flex items-center gap-1">
                  {recentMatches.slice(0, 5).map((match) => {
                    const letter =
                      match.outcome === 'WIN'
                        ? 'V'
                        : match.outcome === 'LOSS'
                          ? 'D'
                          : 'E';
                    return (
                      <span
                        key={match.id}
                        title={`${match.problemTitle} vs ${match.opponentUsername}`}
                        className={cn(
                          'flex h-5 w-5 items-center justify-center rounded-md font-mono text-[11px] font-semibold',
                          match.outcome === 'WIN'
                            ? 'bg-[#2ECC8F]/15 text-[#48DCA3]'
                            : match.outcome === 'LOSS'
                              ? 'bg-[#F05A5A]/15 text-[#FF8585]'
                              : 'bg-white/[0.07] text-[#98A0AD]',
                        )}
                      >
                        {letter}
                      </span>
                    );
                  })}
                </div>
              </div>
            )}

            {favoriteLanguage && (
              <div className="inline-flex items-center gap-1.5 text-[#98A0AD]">
                <PixelIcon name="code" size={13} className="text-[#7CA3FF]" />
                <span>{favoriteLanguage.label}</span>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Footer Quick Links */}
      <div className="flex items-center gap-2 border-t border-white/[0.07] pt-4">
        <Link href="/leaderboard" className="flex-1">
          <PixelButton variant="secondary" size="sm" fullWidth>
            <PixelIcon name="trophy" size={14} />
            Ranking global
          </PixelButton>
        </Link>
        <Link href="/profile" className="flex-1">
          <PixelButton variant="ghost" size="sm" fullWidth>
            <PixelIcon name="user" size={14} />
            Meu perfil
          </PixelButton>
        </Link>
      </div>
    </aside>
  );
}
