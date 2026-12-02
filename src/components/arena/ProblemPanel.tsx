'use client';

import React from 'react';
import type { Problem } from '@/types';
import { DIFFICULTY_CONFIG } from '@/domain';
import { PixelBadge } from '@/components/ui';

export interface ProblemPanelProps {
  problem: Problem;
}

export const ProblemPanel = React.memo(function ProblemPanel({
  problem,
}: ProblemPanelProps) {
  const diffMeta = DIFFICULTY_CONFIG[problem.difficulty];

  return (
    <section
      aria-label="Enunciado do desafio"
      className="flex h-full flex-col overflow-y-auto bg-[#16181C] p-6 space-y-6"
    >
      <div className="space-y-2.5 border-b border-white/[0.08] pb-5">
        <div className="flex flex-wrap items-center gap-2.5">
          <PixelBadge variant={diffMeta.badgeVariant}>
            {diffMeta.label}
          </PixelBadge>
          <span className="rounded-md border border-white/[0.07] bg-[#131416] px-2 py-0.5 font-mono text-xs text-[#98A0AD]">
            {problem.functionName}()
          </span>
        </div>
        <h1 className="font-display text-xl font-semibold tracking-tight text-[#F0F2F5]">
          {problem.title}
        </h1>
      </div>

      <div className="max-w-[65ch] space-y-3 text-sm leading-relaxed text-[#D8DEE6]">
        <p>{problem.description}</p>
      </div>

      <div className="space-y-3">
        <h2 className="text-xs font-semibold text-[#98A0AD]">Exemplos</h2>
        <div className="space-y-3">
          {problem.examples.map((example, idx) => (
            <div
              key={idx}
              className="rounded-xl border border-white/[0.07] bg-[#131416] p-4 font-mono text-xs space-y-1.5"
            >
              <p className="font-sans text-[11px] font-medium text-[#666F7D]">
                Exemplo {idx + 1}
              </p>
              <p>
                <span className="text-[#98A0AD]">Entrada: </span>
                <span className="text-[#F0F2F5]">{example.input}</span>
              </p>
              <p>
                <span className="text-[#98A0AD]">Saída: </span>
                <span className="text-[#48DCA3]">{example.output}</span>
              </p>
              {example.explanation && (
                <p className="pt-1 font-sans text-xs leading-relaxed text-[#98A0AD]">
                  Explicação: {example.explanation}
                </p>
              )}
            </div>
          ))}
        </div>
      </div>

      <div className="space-y-2.5">
        <h2 className="text-xs font-semibold text-[#98A0AD]">Restrições</h2>
        <ul className="list-disc space-y-1.5 pl-5 font-mono text-xs text-[#98A0AD]">
          {problem.constraints.map((constraint, idx) => (
            <li key={idx}>{constraint}</li>
          ))}
        </ul>
      </div>
    </section>
  );
});
