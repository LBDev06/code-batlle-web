'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import type { LeaderboardResponse } from '@/types';
import { getRankTier } from '@/domain';
import { getProfileService } from '@/services';
import { useSession } from '@/stores/session-store';
import {
  PixelBadge,
  PixelButton,
  PixelCard,
  PixelIcon,
  UserAvatar,
  cn,
} from '@/components/ui';

const PAGE_LIMIT = 10;

export default function LeaderboardPage() {
  const { user } = useSession();
  const [page, setPage] = useState(1);
  const [data, setData] = useState<LeaderboardResponse | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      const response = await getProfileService().getLeaderboard(
        page,
        PAGE_LIMIT,
        user?.id ?? null,
      );
      if (!active) return;
      setData(response);
      setLoading(false);
    }
    void load();
    return () => {
      active = false;
    };
  }, [page, user?.id]);

  return (
    <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6 space-y-8">
      <div className="animate-reveal flex flex-wrap items-end justify-between gap-4 border-b border-white/[0.08] pb-7">
        <div>
          <h1 className="font-display text-3xl font-semibold tracking-tight text-[#F0F2F5]">
            Ranking global
          </h1>
          <p className="mt-1.5 text-sm text-[#98A0AD]">
            Classificação oficial da Temporada 01 baseada apenas em partidas
            ranqueadas 1v1.
          </p>
        </div>

        <Link href="/lobby">
          <PixelButton variant="primary" size="sm" pixelFont>
            <PixelIcon name="swords" size={14} />
            Disputar ranqueada
          </PixelButton>
        </Link>
      </div>

      {/* Current user position highlight */}
      {data?.currentUserEntry && (
        <PixelCard
          variant="highlight"
          className="flex flex-wrap items-center justify-between gap-4"
        >
          <div className="flex items-center gap-4">
            <span className="font-mono text-2xl font-semibold text-[#7CA3FF] tabular-nums">
              #{data.currentUserEntry.rank}
            </span>
            <UserAvatar
              avatarId={data.currentUserEntry.avatarId}
              avatarUrl={data.currentUserEntry.avatarUrl}
              username={data.currentUserEntry.username}
              size="md"
              tone="primary"
            />
            <div>
              <p className="text-xs text-[#98A0AD]">Sua posição atual</p>
              <div className="mt-0.5 flex items-center gap-2">
                <span className="font-medium text-[#F0F2F5]">
                  {data.currentUserEntry.username}
                </span>
                <PixelBadge
                  variant={getRankTier(data.currentUserEntry.elo).badgeVariant}
                >
                  {getRankTier(data.currentUserEntry.elo).label}
                </PixelBadge>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-8 text-right">
            <div>
              <p className="text-xs text-[#666F7D]">Aproveitamento</p>
              <p className="mt-0.5 font-mono text-sm font-medium text-[#48DCA3] tabular-nums">
                {data.currentUserEntry.winRate}%
              </p>
            </div>
            <div>
              <p className="text-xs text-[#666F7D]">ELO</p>
              <p className="mt-0.5 font-mono text-xl font-semibold text-[#F0F2F5] tabular-nums">
                {data.currentUserEntry.elo}
              </p>
            </div>
          </div>
        </PixelCard>
      )}

      {/* Paginated Leaderboard Table */}
      <PixelCard noPadding className="overflow-hidden">
        {loading || !data ? (
          <div className="p-10 text-center text-sm text-[#98A0AD]">
            Carregando classificação...
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-white/[0.07] text-xs font-medium text-[#666F7D]">
                    <th className="px-5 py-3.5 font-medium">Posição</th>
                    <th className="px-5 py-3.5 font-medium">Jogador</th>
                    <th className="px-5 py-3.5 font-medium">Faixa</th>
                    <th className="px-5 py-3.5 text-right font-medium">
                      V / D / E
                    </th>
                    <th className="px-5 py-3.5 text-right font-medium">
                      Aproveitamento
                    </th>
                    <th className="px-5 py-3.5 text-right font-medium">ELO</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/[0.06]">
                  {data.items.map((entry) => {
                    const isMe = entry.userId === user?.id;
                    const tier = getRankTier(entry.elo);
                    return (
                      <tr
                        key={entry.userId}
                        data-current-user={isMe ? 'true' : undefined}
                        className={cn(
                          'transition-colors duration-150',
                          isMe
                            ? 'bg-[#4C7EFF]/[0.09]'
                            : 'hover:bg-white/[0.03]',
                        )}
                      >
                        <td className="px-5 py-3.5 font-mono text-xs font-medium tabular-nums">
                          <span
                            className={cn(
                              entry.rank === 1
                                ? 'text-[#F3C873]'
                                : entry.rank <= 3
                                  ? 'text-[#7CA3FF]'
                                  : 'text-[#666F7D]',
                            )}
                          >
                            #{entry.rank}
                          </span>
                        </td>
                        <td className="px-5 py-3.5 font-medium text-[#F0F2F5]">
                          <div className="flex items-center gap-2.5">
                            <UserAvatar
                              avatarId={entry.avatarId}
                              avatarUrl={entry.avatarUrl}
                              username={entry.username}
                              size="xs"
                              tone={isMe ? 'primary' : 'default'}
                            />
                            <span>{entry.username}</span>
                            {isMe && (
                              <PixelBadge variant="cyan">VOCÊ</PixelBadge>
                            )}
                          </div>
                        </td>
                        <td className="px-5 py-3.5">
                          <PixelBadge variant={tier.badgeVariant}>
                            {tier.label}
                          </PixelBadge>
                        </td>
                        <td className="px-5 py-3.5 text-right font-mono text-xs text-[#98A0AD] tabular-nums">
                          <span className="text-[#48DCA3]">{entry.wins}</span> /{' '}
                          <span className="text-[#FF8585]">{entry.losses}</span>{' '}
                          / {entry.draws}
                        </td>
                        <td className="px-5 py-3.5 text-right font-mono text-xs text-[#F0F2F5] tabular-nums">
                          {entry.winRate}%
                        </td>
                        <td className="px-5 py-3.5 text-right font-mono text-sm font-semibold text-[#F0F2F5] tabular-nums">
                          {entry.elo}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <div className="flex items-center justify-between border-t border-white/[0.07] bg-[#181A1F] px-5 py-3 text-xs">
              <PixelButton
                variant="secondary"
                size="sm"
                disabled={data.page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
              >
                <PixelIcon name="chevron-left" size={13} />
                Anterior
              </PixelButton>
              <span className="font-mono text-[#98A0AD] tabular-nums">
                Página {data.page} de {data.totalPages} ({data.total} jogadores)
              </span>
              <PixelButton
                variant="secondary"
                size="sm"
                disabled={data.page >= data.totalPages}
                onClick={() => setPage((p) => Math.min(data.totalPages, p + 1))}
              >
                Próxima
                <PixelIcon name="chevron-right" size={13} />
              </PixelButton>
            </div>
          </>
        )}
      </PixelCard>
    </main>
  );
}
