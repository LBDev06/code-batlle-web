'use client';

import React from 'react';
import dynamic from 'next/dynamic';
import type { SupportedLanguage } from '@/types';
import { getLanguageDefinition } from '@/domain';
import { PixelButton, PixelIcon } from '@/components/ui';
import { LanguageSelect } from './LanguageSelect';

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
          <LanguageSelect
            value={language}
            onChange={onLanguageChange}
            disabled={readOnly}
          />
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
