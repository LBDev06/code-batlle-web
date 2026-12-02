import type { SupportedLanguage } from '@/types';

export interface LanguageDefinition {
  id: SupportedLanguage;
  label: string;
  shortLabel: string;
  monacoLanguage: string;
  fileExtension: string;
}

/**
 * Registro extensível de linguagens suportadas na arena (OCP).
 * Para adicionar Java, Go, C++ ou Rust no futuro, basta registrar uma nova entrada aqui.
 */
export const LANGUAGE_REGISTRY: Record<SupportedLanguage, LanguageDefinition> = {
  javascript: {
    id: 'javascript',
    label: 'JavaScript',
    shortLabel: 'JS',
    monacoLanguage: 'javascript',
    fileExtension: 'js',
  },
  typescript: {
    id: 'typescript',
    label: 'TypeScript',
    shortLabel: 'TS',
    monacoLanguage: 'typescript',
    fileExtension: 'ts',
  },
  python: {
    id: 'python',
    label: 'Python 3',
    shortLabel: 'PY',
    monacoLanguage: 'python',
    fileExtension: 'py',
  },
};

export const SUPPORTED_LANGUAGES: LanguageDefinition[] =
  Object.values(LANGUAGE_REGISTRY);

export function getLanguageDefinition(
  language: SupportedLanguage,
): LanguageDefinition {
  return LANGUAGE_REGISTRY[language];
}
