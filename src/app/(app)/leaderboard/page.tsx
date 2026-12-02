'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import type { LeaderboardResponse } from '@/types';
import { AVATARS, getRankTier } from '@/domain';
import { getProfileService } from '@/services';
import { useSession } from '@/stores/session-store';
import {
  PixelBadge,
  PixelButton,
  PixelCard,
  PixelIcon,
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
    <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <PixelBadge variant="purple" className="mb-2">
            TEMPORADA 01 • ELO GLOBAL
          </PixelBadge>
          <h1 className="font-pixel text-2xl text-[#F1F5F9]">
            RANKING GLOBAL
          </h1>
          <p className="mt-1 text-sm text-[#94A3B8]">
            Classificação oficial baseada apenas em partidas ranqueadas 1v1.
          </p>
        </div>

        <Link href="/lobby">
          <PixelButton variant="primary" size="sm" pixelFont>
            <PixelIcon name="swords" size={14} />
            Disputar Ranqueada
          </PixelButton>
        </Link>
      </div>

      {/* Current user position highlight */}
      {data?.currentUserEntry && (
        <PixelCard
          variant="highlight"
          className="flex flex-wrap items-center justify-between gap-4"
        >
          <div className="flex items-center gap-3">
            <span className="font-pixel text-xl text-[#38BDF8]">
              #{data.currentUserEntry.rank}
            </span>
            <div>
              <p className="text-xs uppercase tracking-wider text-[#94A3B8]">
                Sua posição atual
              </p>
              <p className="font-semibold text-[#F1F5F9]">
                {data.currentUserEntry.username}{' '}
                <PixelBadge
                  variant={getRankTier(data.currentUserEntry.elo).badgeVariant}
                  className="ml-1"
                >
                  {getRankTier(data.currentUserEntry.elo).label}
                </PixelBadge>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-6 text-right">
            <div>
              <p className="text-[11px] uppercase text-[#94A3B8]">Win Rate</p>
              <p className="font-mono text-sm text-[#4ADE80]">
                {data.currentUserEntry.winRate}%
              </p>
            </div>
            <div>
              <p className="text-[11px] uppercase text-[#94A3B8]">ELO</p>
              <p className="font-pixel text-lg text-[#38BDF8]">
                {data.currentUserEntry.elo}
              </p>
            </div>
          </div>
        </PixelCard>
      )}

      {/* Paginated Leaderboard Table */}
      <PixelCard noPadding className="overflow-hidden">
        {loading || !data ? (
          <div className="p-8 text-center text-sm text-[#94A3B8]">
            Carregando classificação...
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b-2 border-[#2A3248] bg-[#1A2030] font-pixel text-[11px] uppercase text-[#94A3B8]">
                    <th className="px-4 py-3">Posição</th>
                    <th className="px-4 py-3">Jogador</th>
                    <th className="px-4 py-3">Faixa</th>
                    <th className="px-4 py-3 text-right">V / D / E</th>
                    <th className="px-4 py-3 text-right">Win Rate</th>
                    <th className="px-4 py-3 text-right">ELO</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#2A3248]">
                  {data.items.map((entry) => {
                    const isMe = entry.userId === user?.id;
                    const tier = getRankTier(entry.elo);
                    const avatar =
                      AVATARS.find((a) => a.id === entry.avatarId) ??
                      AVATARS[0]!;
                    return (
                      <tr
                        key={entry.userId}
                        data-current-user={isMe ? 'true' : undefined}
                        className={cn(
                          'transition-colors',
                          isMe
                            ? 'bg-[#38BDF8]/10'
                            : 'hover:bg-[#1A2030]/60',
                        )}
                      >
                        <td className="px-4 py-3 font-pixel text-xs">
                          <span
                            className={cn(
                              entry.rank === 1
                                ? 'text-[#F59E0B]'
                                : entry.rank <= 3
                                  ? 'text-[#38BDF8]'
                                  : 'text-[#94A3B8]',
                            )}
                          >
                            #{entry.rank}
                          </span>
                        </td>
                        <td className="px-4 py-3 font-semibold text-[#F1F5F9]">
                          <span className="mr-2" aria-hidden="true">
                            {avatar.glyph}
                          </span>
                          {entry.username}
                          {isMe && (
                            <PixelBadge variant="cyan" className="ml-2">
                              VOCÊ
                            </PixelBadge>
                          )}
                        </td>
                        <td className="px-4 py-3">
                          <PixelBadge variant={tier.badgeVariant}>
                            {tier.label}
                          </PixelBadge>
                        </td>
                        <td className="px-4 py-3 text-right font-mono text-xs text-[#94A3B8]">
                          <span className="text-[#4ADE80]">{entry.wins}</span> /{' '}
                          <span className="text-[#F87171]">{entry.losses}</span>{' '}
                          / {entry.draws}
                        </td>
                        <td className="px-4 py-3 text-right font-mono text-xs text-[#F1F5F9]">
                          {entry.winRate}%
                        </td>
                        <td className="px-4 py-3 text-right font-pixel text-sm text-[#38BDF8]">
                          {entry.elo}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <div className="flex items-center justify-between border-t border-[#2A3248] bg-[#1A2030] px-4 py-3 text-xs">
              <PixelButton
                variant="secondary"
                size="sm"
                disabled={data.page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
              >
                <PixelIcon name="chevron-left" size={12} />
                Anterior
              </PixelButton>
              <span className="font-pixel text-[#94A3B8]">
                PÁGINA {data.page} DE {data.totalPages} ({data.total} JOGADORES)
              </span>
              <PixelButton
                variant="secondary"
                size="sm"
                disabled={data.page >= data.totalPages}
                onClick={() => setPage((p) => Math.min(data.totalPages, p + 1))}
              >
                Próxima
                <PixelIcon name="chevron-right" size={12} />
              </PixelButton>
            </div>
          </>
        )}
      </PixelCard>
    </main>
  );
}
