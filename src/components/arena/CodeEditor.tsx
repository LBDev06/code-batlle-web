'use client';

import React from 'react';
import dynamic from 'next/dynamic';
import type { SupportedLanguage } from '@/types';
import { getLanguageDefinition, SUPPORTED_LANGUAGES } from '@/domain';
import { PixelButton, PixelIcon } from '@/components/ui';

const MonacoEditor = dynamic(() => import('@monaco-editor/react'), {
  ssr: false,
  loading: () => (
    <div className="flex h-full min-h-[300px] items-center justify-center bg-[#0B0D14] font-mono text-xs text-[#64748B]">
      Inicializando Monaco Editor...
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
    <div className="flex h-full flex-col bg-[#0B0D14]">
      {/* Editor Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-[#2A3248] bg-[#1A2030] px-3 py-2">
        <div className="flex items-center gap-2">
          <PixelIcon name="code" size={14} className="text-[#38BDF8]" />
          <label
            htmlFor="arena-language-select"
            className="sr-only"
          >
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
            className="rounded-none border border-[#3D4966] bg-[#0B0D14] px-2.5 py-1 font-mono text-xs text-[#F1F5F9] focus:border-[#38BDF8] focus:outline-none"
          >
            {SUPPORTED_LANGUAGES.map((lang) => (
              <option key={lang.id} value={lang.id}>
                {lang.label}
              </option>
            ))}
          </select>
          <span className="font-mono text-[11px] text-[#64748B]">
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
          Resetar Código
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
            padding: { top: 12, bottom: 12 },
          }}
        />
      </div>
    </div>
  );
});
