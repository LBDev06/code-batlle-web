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
      className="flex h-full flex-col overflow-y-auto bg-[#131722] p-5 space-y-6"
    >
      <div className="space-y-2 border-b border-[#2A3248] pb-4">
        <div className="flex items-center gap-2">
          <PixelBadge variant={diffMeta.badgeVariant}>
            {diffMeta.label}
          </PixelBadge>
          <span className="font-mono text-xs text-[#64748B]">
            Função: {problem.functionName}()
          </span>
        </div>
        <h1 className="font-pixel text-lg text-[#F1F5F9]">{problem.title}</h1>
      </div>

      <div className="space-y-3 text-sm leading-relaxed text-[#E2E8F0]">
        <p>{problem.description}</p>
      </div>

      <div className="space-y-3">
        <h2 className="font-pixel text-xs uppercase tracking-wider text-[#38BDF8]">
          EXEMPLOS
        </h2>
        <div className="space-y-3">
          {problem.examples.map((example, idx) => (
            <div
              key={idx}
              className="border-2 border-[#2A3248] bg-[#0B0D14] p-3.5 font-mono text-xs space-y-1.5"
            >
              <p className="text-[11px] font-sans font-semibold uppercase tracking-wider text-[#64748B]">
                Exemplo {idx + 1}
              </p>
              <p>
                <span className="text-[#94A3B8]">Entrada: </span>
                <span className="text-[#F1F5F9]">{example.input}</span>
              </p>
              <p>
                <span className="text-[#94A3B8]">Saída: </span>
                <span className="text-[#4ADE80]">{example.output}</span>
              </p>
              {example.explanation && (
                <p className="pt-1 font-sans text-xs text-[#94A3B8]">
                  Explicação: {example.explanation}
                </p>
              )}
            </div>
          ))}
        </div>
      </div>

      <div className="space-y-2">
        <h2 className="font-pixel text-xs uppercase tracking-wider text-[#C084FC]">
          RESTRIÇÕES
        </h2>
        <ul className="list-disc space-y-1.5 pl-5 font-mono text-xs text-[#94A3B8]">
          {problem.constraints.map((constraint, idx) => (
            <li key={idx}>{constraint}</li>
          ))}
        </ul>
      </div>
    </section>
  );
});
