'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import type { MatchDetail } from '@/types';
import {
  DIFFICULTY_CONFIG,
  FINISH_REASON_LABELS,
  formatCountdown,
  formatEloDelta,
} from '@/domain';
import { ApiClientError, getProfileService } from '@/services';
import { useSession } from '@/stores/session-store';
import {
  PixelBadge,
  PixelButton,
  PixelCard,
  PixelIcon,
  cn,
} from '@/components/ui';
import { SolutionDiffViewer } from './SolutionDiffViewer';

export function MatchReviewView({ matchId }: { matchId: string }) {
  const { user } = useSession();
  const [match, setMatch] = useState<MatchDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    async function loadMatch() {
      setLoading(true);
      setError(null);
      try {
        const detail = await getProfileService().getMatchDetail(matchId);
        if (!active) return;
        setMatch(detail);
      } catch (err) {
        if (!active) return;
        setError(
          err instanceof ApiClientError
            ? err.message
            : 'Não foi possível carregar os detalhes da partida.',
        );
      } finally {
        if (active) setLoading(false);
      }
    }
    void loadMatch();
    return () => {
      active = false;
    };
  }, [matchId]);

  if (loading) {
    return (
      <main className="mx-auto max-w-6xl px-4 py-16 text-center text-sm text-[#98A0AD]">
        Carregando resumo da partida...
      </main>
    );
  }

  if (error || !match) {
    return (
      <main className="mx-auto max-w-xl px-4 py-14">
        <PixelCard variant="danger" className="space-y-4 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border border-[#F05A5A]/30 bg-[#F05A5A]/12 text-[#FF8585]">
            <PixelIcon name="alert" size={22} />
          </div>
          <h1 className="font-display text-xl font-semibold tracking-tight text-[#F0F2F5]">
            Partida não encontrada
          </h1>
          <p className="text-sm text-[#98A0AD]">{error}</p>
          <div className="pt-1">
            <Link href="/lobby">
              <PixelButton variant="primary">Voltar ao lobby</PixelButton>
            </Link>
          </div>
        </PixelCard>
      </main>
    );
  }

  const me =
    match.players.find((p) => p.userId === user?.id) ?? match.players[0];
  const isDraw = match.winnerId === null;
  const didWin = !isDraw && match.winnerId === me.userId;
  const durationSeconds = Math.max(
    1,
    Math.round(
      (Date.parse(match.finishedAt) - Date.parse(match.startedAt)) / 1000,
    ),
  );
  const diffMeta = DIFFICULTY_CONFIG[match.difficulty];

  const bannerConfig = isDraw
    ? {
        title: 'Empate técnico',
        subtitle: FINISH_REASON_LABELS[match.reason],
        surfaceClass:
          'border-[#EAB34B]/30 bg-gradient-to-br from-[#EAB34B]/[0.1] via-[#1A1C20] to-[#1A1C20]',
        titleClass: 'text-[#F3C873]',
      }
    : didWin
      ? {
          title: 'Vitória!',
          subtitle: FINISH_REASON_LABELS[match.reason],
          surfaceClass:
            'border-[#2ECC8F]/30 bg-gradient-to-br from-[#2ECC8F]/[0.1] via-[#1A1C20] to-[#1A1C20]',
          titleClass: 'text-[#48DCA3]',
        }
      : {
          title: 'Derrota',
          subtitle: FINISH_REASON_LABELS[match.reason],
          surfaceClass:
            'border-[#F05A5A]/30 bg-gradient-to-br from-[#F05A5A]/[0.1] via-[#1A1C20] to-[#1A1C20]',
          titleClass: 'text-[#FF8585]',
        };

  return (
    <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6 space-y-10">
      {/* Result Banner */}
      <div
        className={cn(
          'animate-reveal rounded-2xl border p-6 sm:p-8 shadow-[inset_0_1px_0_rgba(255,255,255,0.06)] flex flex-wrap items-center justify-between gap-6',
          bannerConfig.surfaceClass,
        )}
      >
        <div className="space-y-3">
          <div className="flex flex-wrap items-center gap-2">
            <PixelBadge variant={match.mode === 'RANKED' ? 'cyan' : 'purple'}>
              {match.mode === 'RANKED' ? 'Ranqueada' : 'Sala privada'}
            </PixelBadge>
            <PixelBadge variant={diffMeta.badgeVariant}>
              {diffMeta.label}
            </PixelBadge>
            <span className="font-mono text-xs text-[#98A0AD] tabular-nums">
              Duração {formatCountdown(durationSeconds)}
            </span>
          </div>

          <h1
            className={cn(
              'font-display text-3xl sm:text-4xl font-semibold tracking-tight',
              bannerConfig.titleClass,
            )}
          >
            {bannerConfig.title}
          </h1>

          <p className="text-sm text-[#D8DEE6]">
            Desafio:{' '}
            <strong className="font-medium text-[#F0F2F5]">
              {match.problem.title}
            </strong>
            <span className="mx-2 text-[#666F7D]">/</span>
            <span className="text-[#98A0AD]">{bannerConfig.subtitle}</span>
          </p>
        </div>

        <div className="flex flex-col items-start sm:items-end gap-4">
          {match.mode === 'RANKED' ? (
            <div className="rounded-xl border border-white/[0.08] bg-[#131416] px-5 py-3.5 text-right">
              <p className="text-xs text-[#98A0AD]">Variação de ELO</p>
              <p
                className={cn(
                  'mt-0.5 font-mono text-2xl font-semibold tabular-nums',
                  me.eloDelta > 0
                    ? 'text-[#48DCA3]'
                    : me.eloDelta < 0
                      ? 'text-[#FF8585]'
                      : 'text-[#F3C873]',
                )}
              >
                {formatEloDelta(me.eloDelta)} ELO
              </p>
              <p className="mt-0.5 font-mono text-xs text-[#666F7D] tabular-nums">
                {me.eloBefore} para {Math.max(100, me.eloBefore + me.eloDelta)}
              </p>
            </div>
          ) : (
            <PixelBadge variant="purple">
              Partida amistosa • sem ELO
            </PixelBadge>
          )}

          <div className="flex flex-wrap items-center gap-2">
            <Link href="/lobby">
              <PixelButton variant="primary" pixelFont>
                <PixelIcon name="swords" size={15} />
                Nova Partida
              </PixelButton>
            </Link>
            <Link href="/leaderboard">
              <PixelButton variant="secondary">
                <PixelIcon name="trophy" size={15} />
                Ranking
              </PixelButton>
            </Link>
            <Link href="/profile">
              <PixelButton variant="ghost">Meu histórico</PixelButton>
            </Link>
          </div>
        </div>
      </div>

      {/* Side-by-side Solution Comparison */}
      <SolutionDiffViewer
        players={match.players}
        winnerId={match.winnerId}
        currentUserId={user?.id}
      />
    </main>
  );
}
