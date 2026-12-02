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
      className="flex h-full flex-col border-t-2 border-[#2A3248] bg-[#131722]"
    >
      {/* Console Header + Action Buttons */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#2A3248] bg-[#1A2030] px-3 py-2">
        <div role="tablist" className="flex items-center gap-1">
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'cases'}
            onClick={() => setActiveTab('cases')}
            className={cn(
              'border px-3 py-1 font-pixel text-[11px] uppercase cursor-pointer',
              activeTab === 'cases'
                ? 'border-[#38BDF8] bg-[#0B0D14] text-[#38BDF8]'
                : 'border-transparent text-[#94A3B8] hover:text-[#F1F5F9]',
            )}
          >
            Casos Públicos ({publicTestCases.length})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'output'}
            onClick={() => setActiveTab('output')}
            className={cn(
              'border px-3 py-1 font-pixel text-[11px] uppercase cursor-pointer',
              activeTab === 'output'
                ? 'border-[#38BDF8] bg-[#0B0D14] text-[#38BDF8]'
                : 'border-transparent text-[#94A3B8] hover:text-[#F1F5F9]',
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
            <PixelIcon name="play" size={13} />
            Testar
          </PixelButton>
          <PixelButton
            variant="emerald"
            size="sm"
            pixelFont
            disabled={disabled || isExecuting}
            onClick={handleSubmitClick}
          >
            <PixelIcon name="send" size={13} />
            Enviar
          </PixelButton>
        </div>
      </div>

      {/* Console Body */}
      <div className="flex-1 overflow-y-auto p-3 font-mono text-xs">
        {activeTab === 'cases' ? (
          <div className="grid gap-2 sm:grid-cols-2">
            {publicTestCases.map((tc, index) => (
              <div
                key={tc.id}
                className="border border-[#2A3248] bg-[#0B0D14] p-2.5 space-y-1"
              >
                <p className="text-[11px] font-sans font-semibold text-[#94A3B8]">
                  Caso #{index + 1}
                </p>
                <p className="text-[#F1F5F9]">Entrada: {tc.inputDisplay}</p>
                <p className="text-[#4ADE80]">Esperado: {tc.expectedDisplay}</p>
              </div>
            ))}
          </div>
        ) : (
          <div className="space-y-3" role="status">
            {!runResult && !submitResult && (
              <p className="text-[#64748B]">
                Clique em <strong>Testar</strong> para validar casos públicos ou{' '}
                <strong>Enviar</strong> para rodar toda a suíte (incluindo casos
                ocultos).
              </p>
            )}

            {submitResult && (
              <div
                className={cn(
                  'border-2 p-3 space-y-2',
                  submitResult.status === 'ACCEPTED'
                    ? 'border-[#22C55E] bg-[#22C55E]/10'
                    : 'border-[#EF4444] bg-[#EF4444]/10',
                )}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <PixelBadge
                    variant={
                      submitResult.status === 'ACCEPTED' ? 'emerald' : 'red'
                    }
                  >
                    {submitResult.status === 'ACCEPTED'
                      ? 'ACEITO • 100% APROVADO'
                      : submitResult.status === 'RUNTIME_ERROR'
                        ? 'ERRO DE EXECUÇÃO'
                        : 'RESPOSTA INCORRETA'}
                  </PixelBadge>
                  <span className="text-[#F1F5F9]">
                    {submitResult.passedTests} / {submitResult.totalTests} testes
                    • {submitResult.runtimeMs}ms
                  </span>
                </div>

                {submitResult.stderr && (
                  <p className="text-[#F87171]">{submitResult.stderr}</p>
                )}

                {submitResult.failedCasePreview && (
                  <div className="border border-[#EF4444]/40 bg-[#0B0D14] p-2 text-[11px] space-y-1">
                    <p className="text-[#94A3B8]">Primeiro caso que falhou:</p>
                    <p>Entrada: {submitResult.failedCasePreview.inputDisplay}</p>
                    <p className="text-[#4ADE80]">
                      Esperado: {submitResult.failedCasePreview.expectedDisplay}
                    </p>
                    <p className="text-[#F87171]">
                      Obtido: {submitResult.failedCasePreview.actualDisplay}
                    </p>
                  </div>
                )}
              </div>
            )}

            {runResult && (
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <PixelBadge
                    variant={
                      runResult.status === 'PASSED' ? 'emerald' : 'amber'
                    }
                  >
                    {runResult.status === 'PASSED'
                      ? 'EXEMPLOS APROVADOS'
                      : 'FALHA NOS EXEMPLOS'}
                  </PixelBadge>
                  <span className="text-[#94A3B8]">
                    {runResult.runtimeMs}ms
                  </span>
                </div>

                {runResult.stderr && (
                  <p className="border border-[#EF4444] bg-[#EF4444]/10 p-2 text-[#F87171]">
                    {runResult.stderr}
                  </p>
                )}

                <div className="grid gap-2 sm:grid-cols-2">
                  {runResult.results.map((res, idx) => (
                    <div
                      key={res.testCaseId}
                      className={cn(
                        'border p-2.5 space-y-1 bg-[#0B0D14]',
                        res.passed
                          ? 'border-[#22C55E]/60'
                          : 'border-[#EF4444]/60',
                      )}
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-sans font-semibold text-[#F1F5F9]">
                          Exemplo #{idx + 1}
                        </span>
                        <span
                          className={
                            res.passed ? 'text-[#4ADE80]' : 'text-[#F87171]'
                          }
                        >
                          {res.passed ? 'PASSOU' : 'FALHOU'}
                        </span>
                      </div>
                      <p className="text-[#94A3B8]">
                        Entrada: {res.inputDisplay}
                      </p>
                      <p className="text-[#4ADE80]">
                        Esperado: {res.expectedDisplay}
                      </p>
                      <p
                        className={
                          res.passed ? 'text-[#F1F5F9]' : 'text-[#F87171]'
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
