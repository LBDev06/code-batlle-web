'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import type { LeaderboardEntry, MatchHistoryItem } from '@/types';
import {
  DIFFICULTY_CONFIG,
  formatCountdown,
  formatEloDelta,
  getRankTier,
} from '@/domain';
import { PixelBadge, PixelIcon, UserAvatar, cn } from '@/components/ui';

interface ArenaActivityPanelProps {
  recentMatches: MatchHistoryItem[];
  nearbyRivals: LeaderboardEntry[];
  currentUserId: string;
  currentUserElo: number;
  loading?: boolean;
}

type ActivityTab = 'matches' | 'rivals';

export function ArenaActivityPanel({
  recentMatches,
  nearbyRivals,
  currentUserId,
  currentUserElo,
  loading = false,
}: ArenaActivityPanelProps) {
  const [activeTab, setActiveTab] = useState<ActivityTab>('matches');

  return (
    <section
      aria-label="Atividade da arena"
      className="flex h-full flex-col justify-between gap-6 rounded-3xl border border-white/[0.08] bg-[#16181D] p-6 sm:p-7"
    >
      <div className="space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="font-display text-xl font-semibold tracking-tight text-[#F0F2F5]">
              Pulso da temporada
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-[#98A0AD]">
              Duelos recentes e competidores próximos no ranking.
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Alternar visualização de atividade"
            className="inline-flex shrink-0 items-center rounded-xl border border-white/[0.08] bg-[#111318] p-1"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'matches'}
              onClick={() => setActiveTab('matches')}
              className={cn(
                'rounded-lg px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer',
                activeTab === 'matches'
                  ? 'bg-white/[0.09] text-[#F0F2F5]'
                  : 'text-[#98A0AD] hover:text-[#F0F2F5]',
              )}
            >
              Últimos duelos
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'rivals'}
              onClick={() => setActiveTab('rivals')}
              className={cn(
                'rounded-lg px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer',
                activeTab === 'rivals'
                  ? 'bg-white/[0.09] text-[#F0F2F5]'
                  : 'text-[#98A0AD] hover:text-[#F0F2F5]',
              )}
            >
              Rivais na faixa
            </button>
          </div>
        </div>

        {loading ? (
          <div className="space-y-2.5 py-2">
            {[1, 2, 3].map((row) => (
              <div
                key={row}
                className="h-14 animate-pulse rounded-xl border border-white/[0.05] bg-[#111318]"
              />
            ))}
          </div>
        ) : activeTab === 'matches' ? (
          recentMatches.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-white/[0.1] bg-[#111318]/70 px-5 py-8 text-center">
              <p className="text-sm font-medium text-[#F0F2F5]">
                Nenhum duelo concluído ainda
              </p>
              <p className="mt-1 text-xs text-[#98A0AD]">
                Inicie uma partida ranqueada acima para registrar sua primeira
                solução e comparar código lado a lado.
              </p>
            </div>
          ) : (
            <div className="animate-tab-in divide-y divide-white/[0.06] border-t border-white/[0.06]">
              {recentMatches.map((match) => {
                const diffMeta = DIFFICULTY_CONFIG[match.difficulty];
                const isWin = match.outcome === 'WIN';
                const isLoss = match.outcome === 'LOSS';
                const outcomeLabel = isWin
                  ? 'Vitória'
                  : isLoss
                    ? 'Derrota'
                    : 'Empate';

                return (
                  <Link
                    key={match.id}
                    href={`/match/${match.id}`}
                    className="group flex flex-wrap items-center justify-between gap-3 py-3.5 transition-colors hover:bg-white/[0.02] px-2 -mx-2 rounded-xl"
                  >
                    <div className="flex min-w-0 items-center gap-3.5">
                      <span
                        aria-hidden="true"
                        className={cn(
                          'h-9 w-1 shrink-0 rounded-full',
                          isWin
                            ? 'bg-[#2ECC8F]'
                            : isLoss
                              ? 'bg-[#F05A5A]'
                              : 'bg-[#666F7D]',
                        )}
                      />
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="truncate text-sm font-medium text-[#F0F2F5] group-hover:text-[#7CA3FF] transition-colors">
                            {match.problemTitle}
                          </span>
                          <PixelBadge variant={diffMeta.badgeVariant}>
                            {diffMeta.label}
                          </PixelBadge>
                        </div>
                        <p className="mt-0.5 text-xs text-[#98A0AD]">
                          {outcomeLabel} contra{' '}
                          <span className="text-[#DCE1EA]">
                            {match.opponentUsername}
                          </span>{' '}
                          ({match.mode === 'RANKED' ? 'Ranqueada' : 'Privada'})
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-4">
                      <span className="hidden font-mono text-xs text-[#666F7D] tabular-nums sm:inline">
                        {formatCountdown(match.durationSeconds)}
                      </span>
                      <span
                        className={cn(
                          'min-w-[44px] text-right font-mono text-xs font-semibold tabular-nums',
                          match.eloDelta > 0
                            ? 'text-[#48DCA3]'
                            : match.eloDelta < 0
                              ? 'text-[#FF8585]'
                              : 'text-[#666F7D]',
                        )}
                      >
                        {match.mode === 'PRIVATE'
                          ? '0'
                          : formatEloDelta(match.eloDelta)}
                      </span>
                      <PixelIcon
                        name="chevron-right"
                        size={14}
                        className="text-[#666F7D] transition-transform duration-150 group-hover:translate-x-0.5 group-hover:text-[#F0F2F5]"
                      />
                    </div>
                  </Link>
                );
              })}
            </div>
          )
        ) : nearbyRivals.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-white/[0.1] bg-[#111318]/70 px-5 py-8 text-center">
            <p className="text-sm font-medium text-[#F0F2F5]">
              Classificação indisponível no momento
            </p>
            <p className="mt-1 text-xs text-[#98A0AD]">
              Consulte o ranking global para acompanhar os competidores ativos.
            </p>
          </div>
        ) : (
          <div className="animate-tab-in divide-y divide-white/[0.06] border-t border-white/[0.06]">
            {nearbyRivals.map((entry) => {
              const isMe = entry.userId === currentUserId;
              const tier = getRankTier(entry.elo);
              const eloGap = entry.elo - currentUserElo;

              return (
                <div
                  key={entry.userId}
                  className={cn(
                    'flex flex-wrap items-center justify-between gap-3 px-2.5 py-3 rounded-xl',
                    isMe && 'bg-[#4C7EFF]/[0.08]',
                  )}
                >
                  <div className="flex items-center gap-3">
                    <span
                      className={cn(
                        'w-8 font-mono text-xs font-semibold tabular-nums',
                        isMe ? 'text-[#7CA3FF]' : 'text-[#666F7D]',
                      )}
                    >
                      #{entry.rank}
                    </span>
                    <UserAvatar
                      avatarId={entry.avatarId}
                      avatarUrl={entry.avatarUrl}
                      username={entry.username}
                      size="sm"
                      tone={isMe ? 'primary' : 'default'}
                    />
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-medium text-[#F0F2F5]">
                          {entry.username}
                        </span>
                        {isMe && <PixelBadge variant="cyan">Você</PixelBadge>}
                      </div>
                      <span className="text-xs text-[#666F7D]">
                        {tier.label} ({entry.winRate}% de vitórias)
                      </span>
                    </div>
                  </div>

                  <div className="text-right">
                    <p className="font-mono text-sm font-semibold text-[#F0F2F5] tabular-nums">
                      {entry.elo} ELO
                    </p>
                    {!isMe && (
                      <p
                        className={cn(
                          'font-mono text-[11px] tabular-nums',
                          eloGap > 0 ? 'text-[#F3C873]' : 'text-[#666F7D]',
                        )}
                      >
                        {eloGap > 0
                          ? `+${eloGap} à frente`
                          : `${Math.abs(eloGap)} atrás`}
                      </p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/[0.07] pt-4 text-xs text-[#666F7D]">
        <span>
          {activeTab === 'matches'
            ? 'Clique em qualquer duelo para abrir o diff de código.'
            : 'Dispute partidas ranqueadas para ultrapassar os rivais acima.'}
        </span>
        <Link
          href={activeTab === 'matches' ? '/profile' : '/leaderboard'}
          className="inline-flex items-center gap-1 font-medium text-[#7CA3FF] hover:text-[#A3BFFF] transition-colors"
        >
          <span>{activeTab === 'matches' ? 'Ver histórico' : 'Ver ranking'}</span>
          <PixelIcon name="chevron-right" size={13} />
        </Link>
      </div>
    </section>
  );
}
