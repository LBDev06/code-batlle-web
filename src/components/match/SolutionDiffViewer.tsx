'use client';

import React, { useState } from 'react';
import type { MatchPlayerSummary } from '@/types';
import { AVATARS, formatCountdown, getLanguageDefinition } from '@/domain';
import {
  HpProgressBar,
  PixelBadge,
  PixelButton,
  PixelCard,
  PixelIcon,
  cn,
} from '@/components/ui';

export interface SolutionDiffViewerProps {
  players: [MatchPlayerSummary, MatchPlayerSummary];
  winnerId: string | null;
  currentUserId?: string;
}

export function SolutionDiffViewer({
  players,
  winnerId,
  currentUserId,
}: SolutionDiffViewerProps) {
  const [copiedUserId, setCopiedUserId] = useState<string | null>(null);

  const handleCopyCode = async (userId: string, code: string) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopiedUserId(userId);
      setTimeout(() => setCopiedUserId(null), 2000);
    } catch {
      // Ignora em ambientes sem clipboard
    }
  };

  return (
    <section
      aria-label="Comparação lado a lado das soluções"
      className="space-y-5"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="font-display text-xl font-semibold tracking-tight text-[#F0F2F5]">
          Comparação de soluções
        </h2>
        <span className="text-xs text-[#98A0AD]">
          Compare a abordagem dos dois competidores linha por linha
        </span>
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        {players.map((player) => {
          const isWinner = winnerId === player.userId;
          const isMe = currentUserId === player.userId;
          const lang = getLanguageDefinition(player.finalLanguage);
          const avatar =
            AVATARS.find((a) => a.id === player.avatarId) ?? AVATARS[0]!;
          const lines = (player.finalCode || '// Sem código enviado').split(
            '\n',
          );

          return (
            <PixelCard
              key={player.userId}
              variant={isWinner ? 'highlight' : 'default'}
              noPadding
              className="flex flex-col overflow-hidden"
            >
              {/* Player Solution Header */}
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.08] bg-[#1E2127] px-5 py-3.5">
                <div className="flex items-center gap-3">
                  <span
                    className="flex h-9 w-9 items-center justify-center rounded-full border border-white/[0.1] bg-[#131416] text-base"
                    aria-hidden="true"
                  >
                    {avatar.glyph}
                  </span>
                  <div>
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="font-medium text-sm text-[#F0F2F5]">
                        {player.username}
                      </span>
                      {isMe && <PixelBadge variant="cyan">VOCÊ</PixelBadge>}
                      {isWinner && (
                        <PixelBadge variant="emerald">Vencedor</PixelBadge>
                      )}
                    </div>
                    <p className="mt-0.5 text-[11px] text-[#98A0AD] tabular-nums">
                      {player.submissionsCount} envio(s) / Melhor marca:{' '}
                      <span className="font-mono">
                        {player.bestSubmissionElapsedSeconds !== null
                          ? formatCountdown(player.bestSubmissionElapsedSeconds)
                          : '--:--'}
                      </span>
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <PixelBadge variant="neutral">{lang.label}</PixelBadge>
                  <PixelButton
                    variant="ghost"
                    size="sm"
                    onClick={() =>
                      handleCopyCode(player.userId, player.finalCode)
                    }
                  >
                    <PixelIcon
                      name={copiedUserId === player.userId ? 'check' : 'copy'}
                      size={13}
                    />
                    {copiedUserId === player.userId ? 'Copiado' : 'Copiar'}
                  </PixelButton>
                </div>
              </div>

              {/* Tests progress bar */}
              <div className="border-b border-white/[0.07] bg-[#16181C] px-5 py-3">
                <HpProgressBar
                  passed={player.passedTests}
                  total={Math.max(1, player.totalTests)}
                  label="Testes aprovados"
                  tone={isWinner ? 'emerald' : 'purple'}
                  compact
                />
              </div>

              {/* Code Viewer with line numbers */}
              <div className="flex-1 overflow-x-auto bg-[#111215] p-5 font-mono text-xs leading-6">
                <pre className="m-0">
                  <code>
                    {lines.map((line, index) => (
                      <div key={index} className="flex gap-4">
                        <span
                          aria-hidden="true"
                          className="w-7 shrink-0 select-none text-right text-[#4B5260] tabular-nums"
                        >
                          {index + 1}
                        </span>
                        <span
                          className={cn(
                            'whitespace-pre text-[#DCE1EA]',
                            line.trim().startsWith('//') ||
                              line.trim().startsWith('#')
                              ? 'text-[#666F7D]'
                              : '',
                          )}
                        >
                          {line || ' '}
                        </span>
                      </div>
                    ))}
                  </code>
                </pre>
              </div>
            </PixelCard>
          );
        })}
      </div>
    </section>
  );
}
