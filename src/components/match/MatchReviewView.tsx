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
      <main className="mx-auto max-w-6xl px-4 py-12 text-center text-sm text-[#94A3B8]">
        Carregando resumo da partida...
      </main>
    );
  }

  if (error || !match) {
    return (
      <main className="mx-auto max-w-xl px-4 py-12">
        <PixelCard variant="danger" className="space-y-4 text-center">
          <PixelIcon name="alert" size={28} className="text-[#F87171]" />
          <h1 className="font-pixel text-lg text-[#F1F5F9]">
            PARTIDA NÃO ENCONTRADA
          </h1>
          <p className="text-sm text-[#94A3B8]">{error}</p>
          <Link href="/lobby">
            <PixelButton variant="primary">Voltar ao Lobby</PixelButton>
          </Link>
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
        title: 'EMPATE TÉCNICO',
        subtitle: FINISH_REASON_LABELS[match.reason],
        borderClass: 'border-[#F59E0B] bg-[#F59E0B]/10',
        titleClass: 'text-[#FBBF24]',
      }
    : didWin
      ? {
          title: 'VITÓRIA!',
          subtitle: FINISH_REASON_LABELS[match.reason],
          borderClass: 'border-[#22C55E] bg-[#22C55E]/10',
          titleClass: 'text-[#4ADE80]',
        }
      : {
          title: 'DERROTA',
          subtitle: FINISH_REASON_LABELS[match.reason],
          borderClass: 'border-[#EF4444] bg-[#EF4444]/10',
          titleClass: 'text-[#F87171]',
        };

  return (
    <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 space-y-8">
      {/* Result Banner */}
      <div
        className={cn(
          'border-2 p-6 sm:p-8 pixel-shadow flex flex-wrap items-center justify-between gap-6',
          bannerConfig.borderClass,
        )}
      >
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <PixelBadge variant={match.mode === 'RANKED' ? 'cyan' : 'purple'}>
              {match.mode === 'RANKED' ? 'Ranqueada' : 'Sala Privada'}
            </PixelBadge>
            <PixelBadge variant={diffMeta.badgeVariant}>
              {diffMeta.label}
            </PixelBadge>
            <span className="font-mono text-xs text-[#94A3B8]">
              Duração: {formatCountdown(durationSeconds)}
            </span>
          </div>

          <h1
            className={cn(
              'font-pixel text-3xl sm:text-4xl tracking-wider',
              bannerConfig.titleClass,
            )}
          >
            {bannerConfig.title}
          </h1>

          <p className="text-sm text-[#E2E8F0]">
            Desafio: <strong>{match.problem.title}</strong> •{' '}
            {bannerConfig.subtitle}
          </p>
        </div>

        <div className="flex flex-col items-start sm:items-end gap-3">
          {match.mode === 'RANKED' ? (
            <div className="border-2 border-[#2A3248] bg-[#0B0D14] px-5 py-3 text-right">
              <p className="text-[11px] uppercase tracking-wider text-[#94A3B8]">
                Variação de ELO
              </p>
              <p
                className={cn(
                  'font-pixel text-2xl',
                  me.eloDelta > 0
                    ? 'text-[#4ADE80]'
                    : me.eloDelta < 0
                      ? 'text-[#F87171]'
                      : 'text-[#FBBF24]',
                )}
              >
                {formatEloDelta(me.eloDelta)} ELO
              </p>
              <p className="font-mono text-xs text-[#64748B]">
                {me.eloBefore} → {Math.max(100, me.eloBefore + me.eloDelta)}
              </p>
            </div>
          ) : (
            <PixelBadge variant="purple">
              PARTIDA AMISTOSA • SEM ELO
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
              <PixelButton variant="ghost">Meu Histórico</PixelButton>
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
