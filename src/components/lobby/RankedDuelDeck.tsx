'use client';

import React from 'react';
import type { Difficulty } from '@/types';
import {
  calculateEloDelta,
  DIFFICULTY_CONFIG,
  DIFFICULTY_LIST,
  formatEloDelta,
} from '@/domain';
import { PixelButton, PixelIcon, cn } from '@/components/ui';

interface RankedDuelDeckProps {
  selectedDifficulty: Difficulty;
  onSelectDifficulty: (difficulty: Difficulty) => void;
  onJoinQueue: () => void;
  userElo: number;
}

const DIFFICULTY_STAGE_META: Record<
  Difficulty,
  {
    cadence: string;
    bars: number;
    sampleTopics: string;
    glowClass: string;
    railClass: string;
    activeSurfaceClass: string;
    barActiveClass: string;
    timeAccentClass: string;
  }
> = {
  EASY: {
    cadence: 'Sprint',
    bars: 1,
    sampleTopics: 'Soma de Dois Números, Palíndromo Válido',
    glowClass: 'bg-[#2ECC8F]/14',
    railClass: 'bg-[#2ECC8F]',
    activeSurfaceClass:
      'border-[#2ECC8F]/45 bg-[#2ECC8F]/[0.07] shadow-[inset_0_1px_0_rgba(72,220,163,0.18)]',
    barActiveClass: 'bg-[#2ECC8F]',
    timeAccentClass: 'text-[#48DCA3]',
  },
  MEDIUM: {
    cadence: 'Padrão',
    bars: 2,
    sampleTopics: 'Parênteses Balanceados, Substring Única',
    glowClass: 'bg-[#EAB34B]/14',
    railClass: 'bg-[#EAB34B]',
    activeSurfaceClass:
      'border-[#EAB34B]/45 bg-[#EAB34B]/[0.07] shadow-[inset_0_1px_0_rgba(243,200,115,0.18)]',
    barActiveClass: 'bg-[#EAB34B]',
    timeAccentClass: 'text-[#F3C873]',
  },
  HARD: {
    cadence: 'Maratona',
    bars: 3,
    sampleTopics: 'Troco Mínimo, Janela Mínima de Substring',
    glowClass: 'bg-[#F05A5A]/14',
    railClass: 'bg-[#F05A5A]',
    activeSurfaceClass:
      'border-[#F05A5A]/45 bg-[#F05A5A]/[0.07] shadow-[inset_0_1px_0_rgba(255,133,133,0.18)]',
    barActiveClass: 'bg-[#F05A5A]',
    timeAccentClass: 'text-[#FF8585]',
  },
};

export function RankedDuelDeck({
  selectedDifficulty,
  onSelectDifficulty,
  onJoinQueue,
  userElo,
}: RankedDuelDeckProps) {
  const activeMeta = DIFFICULTY_CONFIG[selectedDifficulty];
  const activeStage = DIFFICULTY_STAGE_META[selectedDifficulty];
  const winDelta = calculateEloDelta(userElo, userElo, 'WIN', 'RANKED');
  const lossDelta = calculateEloDelta(userElo, userElo, 'LOSS', 'RANKED');

  return (
    <section
      aria-label="Fila rápida ranqueada"
      className="animate-reveal relative h-full overflow-hidden rounded-3xl border border-white/[0.1] bg-[#17191F] shadow-[inset_0_1px_0_rgba(255,255,255,0.06),0_28px_60px_-30px_rgba(0,0,0,0.8)]"
    >
      {/* Subtle architectural coordinate backdrop */}
      <div
        aria-hidden="true"
        className="lobby-stage-grid pointer-events-none absolute inset-0 opacity-75"
      />

      {/* Reactive difficulty stage light */}
      <div
        aria-hidden="true"
        className={cn(
          'pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full blur-3xl transition-colors duration-500',
          activeStage.glowClass,
        )}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-28 -left-20 h-64 w-64 rounded-full bg-[#4C7EFF]/10 blur-3xl"
      />

      <div className="relative flex h-full flex-col justify-between gap-7 p-6 sm:p-8">
        {/* Top Signal Row */}
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="inline-flex items-center gap-2 rounded-full border border-[#2ECC8F]/30 bg-[#2ECC8F]/10 px-3 py-1 text-xs font-medium text-[#48DCA3]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#2ECC8F] animate-soft-breathe" />
              Fila ranqueada 1v1 ativa
            </span>

            <div className="inline-flex items-center gap-2 text-xs text-[#98A0AD]">
              <span>Aposta ELO</span>
              <span className="font-mono font-medium text-[#48DCA3] tabular-nums">
                {formatEloDelta(winDelta)}
              </span>
              <span className="text-white/20">/</span>
              <span className="font-mono font-medium text-[#FF8585] tabular-nums">
                {formatEloDelta(lossDelta)}
              </span>
            </div>
          </div>

          <div className="max-w-xl">
            <h2 className="font-display text-3xl font-semibold leading-[1.1] tracking-[-0.03em] text-[#F0F2F5] sm:text-[34px]">
              Entre na arena para seu próximo duelo 1v1
            </h2>
            <p className="mt-2.5 text-sm leading-relaxed text-[#98A0AD]">
              Selecione o nível do desafio para parear com um competidor da sua
              faixa. Quem passar em 100% dos casos de teste primeiro vence na
              hora.
            </p>
          </div>

          {/* Tactile Difficulty Track */}
          <div
            role="radiogroup"
            aria-label="Selecionar dificuldade da fila ranqueada"
            className="grid gap-3 sm:grid-cols-3"
          >
            {DIFFICULTY_LIST.map((diff) => {
              const meta = DIFFICULTY_CONFIG[diff];
              const stage = DIFFICULTY_STAGE_META[diff];
              const isSelected = selectedDifficulty === diff;

              return (
                <button
                  key={diff}
                  type="button"
                  role="radio"
                  aria-checked={isSelected}
                  onClick={() => onSelectDifficulty(diff)}
                  className={cn(
                    'group relative flex flex-col justify-between gap-3.5 overflow-hidden rounded-2xl border p-4 text-left transition-all duration-200 ease-out cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4C7EFF]',
                    isSelected
                      ? stage.activeSurfaceClass
                      : 'border-white/[0.08] bg-[#121419]/85 hover:border-white/[0.16] hover:bg-[#161920]',
                  )}
                >
                  {/* Top indicator rail when selected */}
                  <span
                    aria-hidden="true"
                    className={cn(
                      'absolute inset-x-0 top-0 h-[2px] transition-opacity duration-200',
                      stage.railClass,
                      isSelected ? 'opacity-100' : 'opacity-0',
                    )}
                  />

                  <div className="flex w-full items-start justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-display text-base font-semibold tracking-tight text-[#F0F2F5]">
                          {meta.label}
                        </span>
                      </div>
                      <span className="text-[11px] text-[#666F7D]">
                        {stage.cadence}
                      </span>
                    </div>

                    <div className="flex flex-col items-end gap-1.5">
                      <span
                        className={cn(
                          'font-mono text-sm font-semibold tabular-nums transition-colors',
                          isSelected ? stage.timeAccentClass : 'text-[#F0F2F5]',
                        )}
                      >
                        {meta.rankedDurationMinutes}m
                      </span>
                      {/* 3-segment intensity gauge */}
                      <span
                        aria-hidden="true"
                        className="flex items-center gap-1"
                      >
                        {[1, 2, 3].map((level) => (
                          <span
                            key={level}
                            className={cn(
                              'h-1.5 w-3 rounded-full transition-colors',
                              level <= stage.bars
                                ? stage.barActiveClass
                                : 'bg-white/[0.09]',
                            )}
                          />
                        ))}
                      </span>
                    </div>
                  </div>

                  <p className="text-xs leading-relaxed text-[#98A0AD]">
                    {meta.description}
                  </p>
                </button>
              );
            })}
          </div>
        </div>

        {/* Recessed Launch Console */}
        <div className="rounded-2xl border border-white/[0.08] bg-[#111318]/95 p-4 sm:p-5">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="font-medium text-[#F0F2F5]">
                  Modo selecionado: {activeMeta.label} (
                  {activeMeta.rankedDurationMinutes} minutos)
                </span>
              </div>
              <p className="text-xs text-[#98A0AD]">
                Desafios nesta fila:{' '}
                <span className="text-[#DCE1EA]">
                  {activeStage.sampleTopics}
                </span>
              </p>
              <p className="text-xs text-[#666F7D]">
                Vitória imediata ao atingir 100% dos casos de teste.
              </p>
            </div>

            <PixelButton
              variant="primary"
              size="lg"
              pixelFont
              onClick={onJoinQueue}
              className="h-12 shrink-0 px-6 text-sm sm:min-w-[196px]"
            >
              <PixelIcon name="swords" size={16} />
              Buscar Partida
            </PixelButton>
          </div>
        </div>
      </div>
    </section>
  );
}
