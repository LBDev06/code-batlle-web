'use client';

import React, { useState } from 'react';
import type {
  BattleRunResultEvent,
  BattleSubmitResultEvent,
  ProblemTestCase,
} from '@/types';
import { PixelBadge, PixelButton, PixelIcon, cn } from '@/components/ui';

export interface TestConsoleProps {
  publicTestCases: ProblemTestCase[];
  runResult: BattleRunResultEvent | null;
  submitResult: BattleSubmitResultEvent | null;
  isExecuting: boolean;
  disabled?: boolean;
  onRun: () => void;
  onSubmit: () => void;
}

export function TestConsole({
  publicTestCases,
  runResult,
  submitResult,
  isExecuting,
  disabled = false,
  onRun,
  onSubmit,
}: TestConsoleProps) {
  const [activeTab, setActiveTab] = useState<'cases' | 'output'>('cases');

  const handleRunClick = () => {
    setActiveTab('output');
    onRun();
  };

  const handleSubmitClick = () => {
    setActiveTab('output');
    onSubmit();
  };

  return (
    <section
      aria-label="Console de testes e submissão"
      className="flex h-full flex-col border-t border-white/[0.08] bg-[#16181C]"
    >
      {/* Console Header + Action Buttons */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.07] bg-[#181A1F] px-3.5 py-2">
        <div
          role="tablist"
          className="flex items-center gap-1 rounded-lg bg-[#131416] p-0.5 border border-white/[0.06]"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'cases'}
            onClick={() => setActiveTab('cases')}
            className={cn(
              'rounded-md px-3 py-1 text-xs font-medium transition-all duration-150 cursor-pointer',
              activeTab === 'cases'
                ? 'bg-white/[0.09] text-[#F0F2F5]'
                : 'text-[#98A0AD] hover:text-[#F0F2F5]',
            )}
          >
            Casos públicos ({publicTestCases.length})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'output'}
            onClick={() => setActiveTab('output')}
            className={cn(
              'rounded-md px-3 py-1 text-xs font-medium transition-all duration-150 cursor-pointer',
              activeTab === 'output'
                ? 'bg-white/[0.09] text-[#F0F2F5]'
                : 'text-[#98A0AD] hover:text-[#F0F2F5]',
            )}
          >
            Resultado
          </button>
        </div>

        <div className="flex items-center gap-2">
          <PixelButton
            variant="secondary"
            size="sm"
            disabled={disabled || isExecuting}
            onClick={handleRunClick}
          >
            <PixelIcon name="play" size={12} />
            Testar
          </PixelButton>
          <PixelButton
            variant="emerald"
            size="sm"
            pixelFont
            disabled={disabled || isExecuting}
            onClick={handleSubmitClick}
          >
            <PixelIcon name="send" size={12} />
            Enviar
          </PixelButton>
        </div>
      </div>

      {/* Console Body */}
      <div className="flex-1 overflow-y-auto p-3.5 font-mono text-xs">
        {activeTab === 'cases' ? (
          <div className="animate-tab-in grid gap-2.5 sm:grid-cols-2">
            {publicTestCases.map((tc, index) => (
              <div
                key={tc.id}
                className="rounded-xl border border-white/[0.07] bg-[#131416] p-3 space-y-1"
              >
                <p className="font-sans text-[11px] font-medium text-[#666F7D]">
                  Caso #{index + 1}
                </p>
                <p className="text-[#F0F2F5]">Entrada: {tc.inputDisplay}</p>
                <p className="text-[#48DCA3]">Esperado: {tc.expectedDisplay}</p>
              </div>
            ))}
          </div>
        ) : (
          <div className="animate-tab-in space-y-3" role="status">
            {!runResult && !submitResult && (
              <p className="font-sans text-xs text-[#666F7D]">
                Clique em <strong className="text-[#98A0AD]">Testar</strong>{' '}
                para validar casos públicos ou{' '}
                <strong className="text-[#98A0AD]">Enviar</strong> para rodar
                toda a suíte (incluindo casos ocultos).
              </p>
            )}

            {submitResult && (
              <div
                className={cn(
                  'rounded-xl border p-3.5 space-y-2.5',
                  submitResult.status === 'ACCEPTED'
                    ? 'border-[#2ECC8F]/35 bg-[#2ECC8F]/10'
                    : 'border-[#F05A5A]/35 bg-[#F05A5A]/10',
                )}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <PixelBadge
                    variant={
                      submitResult.status === 'ACCEPTED' ? 'emerald' : 'red'
                    }
                  >
                    {submitResult.status === 'ACCEPTED'
                      ? 'Aceito — 100% aprovado'
                      : submitResult.status === 'RUNTIME_ERROR'
                        ? 'Erro de execução'
                        : 'Resposta incorreta'}
                  </PixelBadge>
                  <span className="text-[#F0F2F5] tabular-nums">
                    {submitResult.passedTests} / {submitResult.totalTests}{' '}
                    testes ({submitResult.runtimeMs}ms)
                  </span>
                </div>

                {submitResult.stderr && (
                  <p className="text-[#FF8585]">{submitResult.stderr}</p>
                )}

                {submitResult.failedCasePreview && (
                  <div className="rounded-lg border border-[#F05A5A]/25 bg-[#131416] p-2.5 text-[11px] space-y-1">
                    <p className="font-sans text-[#98A0AD]">
                      Primeiro caso que falhou:
                    </p>
                    <p>Entrada: {submitResult.failedCasePreview.inputDisplay}</p>
                    <p className="text-[#48DCA3]">
                      Esperado: {submitResult.failedCasePreview.expectedDisplay}
                    </p>
                    <p className="text-[#FF8585]">
                      Obtido: {submitResult.failedCasePreview.actualDisplay}
                    </p>
                  </div>
                )}
              </div>
            )}

            {runResult && (
              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <PixelBadge
                    variant={
                      runResult.status === 'PASSED' ? 'emerald' : 'amber'
                    }
                  >
                    {runResult.status === 'PASSED'
                      ? 'Exemplos aprovados'
                      : 'Falha nos exemplos'}
                  </PixelBadge>
                  <span className="text-[#98A0AD] tabular-nums">
                    {runResult.runtimeMs}ms
                  </span>
                </div>

                {runResult.stderr && (
                  <p className="rounded-xl border border-[#F05A5A]/35 bg-[#F05A5A]/10 p-3 text-[#FF8585]">
                    {runResult.stderr}
                  </p>
                )}

                <div className="grid gap-2.5 sm:grid-cols-2">
                  {runResult.results.map((res, idx) => (
                    <div
                      key={res.testCaseId}
                      className={cn(
                        'rounded-xl border p-3 space-y-1 bg-[#131416]',
                        res.passed
                          ? 'border-[#2ECC8F]/30'
                          : 'border-[#F05A5A]/35',
                      )}
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-sans font-medium text-[#F0F2F5]">
                          Exemplo #{idx + 1}
                        </span>
                        <span
                          className={
                            res.passed ? 'text-[#48DCA3]' : 'text-[#FF8585]'
                          }
                        >
                          {res.passed ? 'Passou' : 'Falhou'}
                        </span>
                      </div>
                      <p className="text-[#98A0AD]">
                        Entrada: {res.inputDisplay}
                      </p>
                      <p className="text-[#48DCA3]">
                        Esperado: {res.expectedDisplay}
                      </p>
                      <p
                        className={
                          res.passed ? 'text-[#F0F2F5]' : 'text-[#FF8585]'
                        }
                      >
                        Obtido: {res.actualDisplay}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
