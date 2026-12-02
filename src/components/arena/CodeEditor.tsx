'use client';

import React from 'react';
import dynamic from 'next/dynamic';
import type { SupportedLanguage } from '@/types';
import { getLanguageDefinition, SUPPORTED_LANGUAGES } from '@/domain';
import { PixelButton, PixelIcon } from '@/components/ui';

const MonacoEditor = dynamic(() => import('@monaco-editor/react'), {
  ssr: false,
  loading: () => (
    <div className="flex h-full min-h-[300px] items-center justify-center bg-[#131416] font-mono text-xs text-[#666F7D]">
      Inicializando editor...
    </div>
  ),
});

export interface CodeEditorProps {
  language: SupportedLanguage;
  code: string;
  onLanguageChange: (language: SupportedLanguage) => void;
  onCodeChange: (code: string) => void;
  onResetCode: () => void;
  readOnly?: boolean;
}

export const CodeEditor = React.memo(function CodeEditor({
  language,
  code,
  onLanguageChange,
  onCodeChange,
  onResetCode,
  readOnly = false,
}: CodeEditorProps) {
  const langDef = getLanguageDefinition(language);

  return (
    <div className="flex h-full flex-col bg-[#131416]">
      {/* Editor Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.08] bg-[#181A1F] px-3.5 py-2">
        <div className="flex items-center gap-2.5">
          <PixelIcon name="code" size={14} className="text-[#7CA3FF]" />
          <label htmlFor="arena-language-select" className="sr-only">
            Linguagem de programação
          </label>
          <select
            id="arena-language-select"
            aria-label="Linguagem de programação"
            value={language}
            disabled={readOnly}
            onChange={(e) =>
              onLanguageChange(e.target.value as SupportedLanguage)
            }
            className="rounded-lg border border-white/[0.1] bg-[#131416] px-2.5 py-1 font-mono text-xs text-[#F0F2F5] transition-colors hover:border-white/[0.18] focus:border-[#4C7EFF]/80 focus:outline-none"
          >
            {SUPPORTED_LANGUAGES.map((lang) => (
              <option key={lang.id} value={lang.id}>
                {lang.label}
              </option>
            ))}
          </select>
          <span className="font-mono text-[11px] text-[#666F7D]">
            solution.{langDef.fileExtension}
          </span>
        </div>

        <PixelButton
          variant="ghost"
          size="sm"
          disabled={readOnly}
          onClick={onResetCode}
        >
          <PixelIcon name="refresh" size={13} />
          Resetar código
        </PixelButton>
      </div>

      {/* Monaco Container */}
      <div className="relative min-h-[280px] flex-1">
        <MonacoEditor
          height="100%"
          language={langDef.monacoLanguage}
          value={code}
          theme="vs-dark"
          onChange={(value) => onCodeChange(value ?? '')}
          options={{
            readOnly,
            minimap: { enabled: false },
            fontSize: 14,
            fontFamily: 'var(--font-jetbrains-mono), monospace',
            lineNumbers: 'on',
            scrollBeyondLastLine: false,
            automaticLayout: true,
            tabSize: 2,
            padding: { top: 14, bottom: 14 },
          }}
        />
      </div>
    </div>
  );
});
