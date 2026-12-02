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
    <section aria-label="Comparação lado a lado das soluções" className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="font-pixel text-base text-[#F1F5F9]">
          COMPARAÇÃO DE SOLUÇÕES (LADO A LADO)
        </h2>
        <span className="text-xs text-[#94A3B8]">
          Estude a abordagem do adversário para evoluir mais rápido
        </span>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        {players.map((player) => {
          const isWinner = winnerId === player.userId;
          const isMe = currentUserId === player.userId;
          const lang = getLanguageDefinition(player.finalLanguage);
          const avatar =
            AVATARS.find((a) => a.id === player.avatarId) ?? AVATARS[0]!;
          const lines = (player.finalCode || '// Sem código enviado').split('\n');

          return (
            <PixelCard
              key={player.userId}
              variant={isWinner ? 'highlight' : 'default'}
              noPadding
              className="flex flex-col overflow-hidden"
            >
              {/* Player Solution Header */}
              <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-[#2A3248] bg-[#1A2030] px-4 py-3">
                <div className="flex items-center gap-2.5">
                  <span className="text-lg" aria-hidden="true">
                    {avatar.glyph}
                  </span>
                  <div>
                    <div className="flex items-center gap-1.5">
                      <span className="font-semibold text-sm text-[#F1F5F9]">
                        {player.username}
                      </span>
                      {isMe && <PixelBadge variant="cyan">VOCÊ</PixelBadge>}
                      {isWinner && (
                        <PixelBadge variant="emerald">VENCEDOR</PixelBadge>
                      )}
                    </div>
                    <p className="text-[11px] text-[#94A3B8]">
                      {player.submissionsCount} envio(s) • Melhor marca:{' '}
                      {player.bestSubmissionElapsedSeconds !== null
                        ? formatCountdown(player.bestSubmissionElapsedSeconds)
                        : '--:--'}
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
              <div className="border-b border-[#2A3248] bg-[#131722] px-4 py-2.5">
                <HpProgressBar
                  passed={player.passedTests}
                  total={Math.max(1, player.totalTests)}
                  label="Testes aprovados"
                  tone={isWinner ? 'emerald' : 'purple'}
                  compact
                />
              </div>

              {/* Code Viewer with line numbers */}
              <div className="flex-1 overflow-x-auto bg-[#0B0D14] p-4 font-mono text-xs leading-6">
                <pre className="m-0">
                  <code>
                    {lines.map((line, index) => (
                      <div key={index} className="flex gap-4">
                        <span
                          aria-hidden="true"
                          className="w-7 shrink-0 select-none text-right text-[#475569]"
                        >
                          {index + 1}
                        </span>
                        <span
                          className={cn(
                            'whitespace-pre text-[#E2E8F0]',
                            line.trim().startsWith('//') ||
                              line.trim().startsWith('#')
                              ? 'text-[#64748B]'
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
