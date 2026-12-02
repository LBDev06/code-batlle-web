'use client';

import React from 'react';
import type { MatchHistoryItem, UserProfile } from '@/types';
import { getRankTierProgress } from '@/domain';
import { PixelBadge, PixelCard, PixelIcon, cn } from '@/components/ui';

export interface ProfileInsightsGridProps {
  user: UserProfile;
  recentHistory: MatchHistoryItem[];
}

export function ProfileInsightsGrid({
  user,
  recentHistory,
}: ProfileInsightsGridProps) {
  const rankProgress = getRankTierProgress(user.elo);
  const { wins, losses, draws, totalMatches, currentWinStreak, bestWinStreak } =
    user.stats;

  const safeTotal = Math.max(1, totalMatches);
  const winPct = totalMatches > 0 ? Math.round((wins / safeTotal) * 100) : 0;
  const drawPct = totalMatches > 0 ? Math.round((draws / safeTotal) * 100) : 0;
  const lossPct =
    totalMatches > 0 ? Math.max(0, 100 - winPct - drawPct) : 0;

  const recentFive = recentHistory.slice(0, 5);
  const rankedCount = recentHistory.filter((m) => m.mode === 'RANKED').length;
  const privateCount = recentHistory.filter((m) => m.mode === 'PRIVATE').length;

  return (
    <section
      aria-label="Resumo de desempenho competitivo"
      className="animate-reveal-delay-1 grid gap-4 md:grid-cols-3"
    >
      {/* Card 1: Win Streaks & Recent Form */}
      <PixelCard className="flex flex-col justify-between gap-4">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-xs font-medium text-[#98A0AD]">
              Sequência de vitórias
            </p>
            <div className="mt-1.5 flex items-baseline gap-2">
              <span className="font-mono text-2xl font-semibold text-[#F3C873] tabular-nums">
                {bestWinStreak}
              </span>
              <span className="text-xs text-[#666F7D]">melhor marca</span>
            </div>
          </div>
          <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#EAB34B]/30 bg-[#EAB34B]/10 text-[#F3C873]">
            <PixelIcon name="flame" size={17} />
          </span>
        </div>

        <div className="space-y-3 border-t border-white/[0.07] pt-3.5">
          <div className="flex items-center justify-between text-xs">
            <span className="text-[#98A0AD]">Sequência atual</span>
            <PixelBadge
              variant={currentWinStreak > 0 ? 'emerald' : 'neutral'}
              className="font-mono tabular-nums"
            >
              {currentWinStreak}{' '}
              {currentWinStreak === 1 ? 'vitória' : 'vitórias'}
            </PixelBadge>
          </div>

          <div className="flex items-center justify-between gap-2 text-xs">
            <span className="text-[#98A0AD]">Forma recente</span>
            {recentFive.length === 0 ? (
              <span className="text-[#666F7D]">Sem duelos</span>
            ) : (
              <div
                className="flex items-center gap-1"
                aria-label="Últimas partidas"
              >
                {recentFive.map((match) => (
                  <span
                    key={match.id}
                    title={`${match.problemTitle} — ${
                      match.outcome === 'WIN'
                        ? 'Vitória'
                        : match.outcome === 'LOSS'
                          ? 'Derrota'
                          : 'Empate'
                    }`}
                    className={cn(
                      'inline-flex h-5 w-5 items-center justify-center rounded-md border font-mono text-[10px] font-semibold',
                      match.outcome === 'WIN'
                        ? 'border-[#2ECC8F]/35 bg-[#2ECC8F]/15 text-[#48DCA3]'
                        : match.outcome === 'LOSS'
                          ? 'border-[#F05A5A]/35 bg-[#F05A5A]/15 text-[#FF8585]'
                          : 'border-[#EAB34B]/35 bg-[#EAB34B]/15 text-[#F3C873]',
                    )}
                  >
                    {match.outcome === 'WIN'
                      ? 'V'
                      : match.outcome === 'LOSS'
                        ? 'D'
                        : 'E'}
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>
      </PixelCard>

      {/* Card 2: ELO & Tier Progression */}
      <PixelCard className="flex flex-col justify-between gap-4">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-xs font-medium text-[#98A0AD]">
              Evolução de faixa
            </p>
            <div className="mt-1.5 flex items-center gap-2">
              <span className="font-display text-lg font-semibold text-[#F0F2F5]">
                {rankProgress.currentTier.label}
              </span>
              <span className="font-mono text-xs text-[#7CA3FF] tabular-nums">
                {user.elo} ELO
              </span>
            </div>
          </div>
          <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#4C7EFF]/30 bg-[#4C7EFF]/10 text-[#7CA3FF]">
            <PixelIcon name="award" size={17} />
          </span>
        </div>

        <div className="space-y-2.5 border-t border-white/[0.07] pt-3.5">
          <div className="flex items-center justify-between text-xs">
            <span className="text-[#98A0AD]">
              {rankProgress.nextTier
                ? `Próxima: ${rankProgress.nextTier.label}`
                : 'Topo da classificação'}
            </span>
            <span className="font-mono text-[#F0F2F5] tabular-nums">
              {rankProgress.progressPercent}%
            </span>
          </div>

          <div
            role="progressbar"
            aria-label="Progresso para a próxima faixa de ELO"
            aria-valuenow={rankProgress.progressPercent}
            aria-valuemin={0}
            aria-valuemax={100}
            className="h-2 w-full overflow-hidden rounded-full bg-white/[0.07]"
          >
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#4C7EFF] to-[#7CA3FF] transition-all duration-500"
              style={{ width: `${rankProgress.progressPercent}%` }}
            />
          </div>

          <p className="text-[11px] text-[#666F7D] tabular-nums">
            {rankProgress.nextTier
              ? `Faltam ${rankProgress.eloToNextTier} pontos de ELO para ${rankProgress.nextTier.label}.`
              : 'Você atingiu a faixa máxima da Temporada 01.'}
          </p>
        </div>
      </PixelCard>

      {/* Card 3: Match Distribution */}
      <PixelCard className="flex flex-col justify-between gap-4">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-xs font-medium text-[#98A0AD]">
              Histórico na arena
            </p>
            <div className="mt-1.5 flex items-baseline gap-2">
              <span className="font-mono text-2xl font-semibold text-[#F0F2F5] tabular-nums">
                {totalMatches}
              </span>
              <span className="text-xs text-[#666F7D]">
                {totalMatches === 1 ? 'duelo disputado' : 'duelos disputados'}
              </span>
            </div>
          </div>
          <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#A47CF3]/30 bg-[#A47CF3]/10 text-[#BEA0F9]">
            <PixelIcon name="swords" size={17} />
          </span>
        </div>

        <div className="space-y-2.5 border-t border-white/[0.07] pt-3.5">
          <div className="flex h-2 w-full overflow-hidden rounded-full bg-white/[0.07]">
            {winPct > 0 && (
              <div
                className="h-full bg-[#2ECC8F]"
                style={{ width: `${winPct}%` }}
              />
            )}
            {drawPct > 0 && (
              <div
                className="h-full bg-[#EAB34B]"
                style={{ width: `${drawPct}%` }}
              />
            )}
            {lossPct > 0 && (
              <div
                className="h-full bg-[#F05A5A]"
                style={{ width: `${lossPct}%` }}
              />
            )}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono tabular-nums">
            <span className="text-[#48DCA3]">{wins}V</span>
            <span className="text-[#F3C873]">{draws}E</span>
            <span className="text-[#FF8585]">{losses}D</span>
            <span className="text-[#666F7D]">
              {rankedCount} ranq · {privateCount} priv
            </span>
          </div>
        </div>
      </PixelCard>
    </section>
  );
}
