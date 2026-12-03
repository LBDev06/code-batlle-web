'use client';

import React, { useEffect, useId, useRef, useState } from 'react';
import type { SupportedLanguage } from '@/types';
import { getLanguageDefinition, SUPPORTED_LANGUAGES } from '@/domain';
import { PixelIcon, cn } from '@/components/ui';

export interface LanguageSelectProps {
  id?: string;
  value: SupportedLanguage;
  onChange: (language: SupportedLanguage) => void;
  disabled?: boolean;
  className?: string;
}

interface LanguageVisualMeta {
  runtimeHint: string;
  badgeClass: string;
  selectedRowClass: string;
  selectedTextClass: string;
  checkClass: string;
}

const LANGUAGE_VISUALS: Record<SupportedLanguage, LanguageVisualMeta> = {
  javascript: {
    runtimeHint: 'Node · ES2023',
    badgeClass: 'border-[#F5D033]/35 bg-[#F5D033]/12 text-[#F7DF1E]',
    selectedRowClass: 'border-[#F5D033]/30 bg-[#F5D033]/[0.09]',
    selectedTextClass: 'text-[#F7DF1E]',
    checkClass: 'text-[#F7DF1E]',
  },
  typescript: {
    runtimeHint: 'TypeScript 5',
    badgeClass: 'border-[#4C7EFF]/40 bg-[#4C7EFF]/15 text-[#7CA3FF]',
    selectedRowClass: 'border-[#4C7EFF]/35 bg-[#4C7EFF]/[0.11]',
    selectedTextClass: 'text-[#7CA3FF]',
    checkClass: 'text-[#7CA3FF]',
  },
  python: {
    runtimeHint: 'Python 3.12',
    badgeClass: 'border-[#2ECC8F]/35 bg-[#2ECC8F]/12 text-[#48DCA3]',
    selectedRowClass: 'border-[#2ECC8F]/30 bg-[#2ECC8F]/[0.10]',
    selectedTextClass: 'text-[#48DCA3]',
    checkClass: 'text-[#48DCA3]',
  },
};

export function LanguageSelect({
  id = 'arena-language-select',
  value,
  onChange,
  disabled = false,
  className,
}: LanguageSelectProps) {
  const generatedId = useId();
  const triggerId = id ?? generatedId;
  const listboxId = `${triggerId}-listbox`;

  const [isOpen, setIsOpen] = useState(false);
  const [highlightedIndex, setHighlightedIndex] = useState(() =>
    Math.max(
      0,
      SUPPORTED_LANGUAGES.findIndex((lang) => lang.id === value),
    ),
  );

  const containerRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  const selectedDef = getLanguageDefinition(value);
  const selectedVisual = LANGUAGE_VISUALS[value];

  useEffect(() => {
    if (!isOpen) return;

    const handlePointerDown = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handlePointerDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
    };
  }, [isOpen]);

  const openMenu = () => {
    if (disabled) return;
    const currentIndex = SUPPORTED_LANGUAGES.findIndex(
      (lang) => lang.id === value,
    );
    setHighlightedIndex(Math.max(0, currentIndex));
    setIsOpen(true);
  };

  const closeMenu = (restoreFocus = false) => {
    setIsOpen(false);
    if (restoreFocus) {
      triggerRef.current?.focus();
    }
  };

  const selectLanguage = (language: SupportedLanguage) => {
    onChange(language);
    closeMenu(true);
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>) => {
    if (disabled) return;

    switch (event.key) {
      case 'ArrowDown': {
        event.preventDefault();
        if (!isOpen) {
          openMenu();
        } else {
          setHighlightedIndex(
            (prev) => (prev + 1) % SUPPORTED_LANGUAGES.length,
          );
        }
        break;
      }
      case 'ArrowUp': {
        event.preventDefault();
        if (!isOpen) {
          openMenu();
        } else {
          setHighlightedIndex(
            (prev) =>
              (prev - 1 + SUPPORTED_LANGUAGES.length) %
              SUPPORTED_LANGUAGES.length,
          );
        }
        break;
      }
      case 'Home': {
        if (isOpen) {
          event.preventDefault();
          setHighlightedIndex(0);
        }
        break;
      }
      case 'End': {
        if (isOpen) {
          event.preventDefault();
          setHighlightedIndex(SUPPORTED_LANGUAGES.length - 1);
        }
        break;
      }
      case 'Enter':
      case ' ': {
        event.preventDefault();
        if (!isOpen) {
          openMenu();
        } else {
          const picked = SUPPORTED_LANGUAGES[highlightedIndex];
          if (picked) {
            selectLanguage(picked.id);
          }
        }
        break;
      }
      case 'Escape': {
        if (isOpen) {
          event.preventDefault();
          closeMenu(true);
        }
        break;
      }
      case 'Tab': {
        if (isOpen) {
          closeMenu(false);
        }
        break;
      }
      default:
        break;
    }
  };

  const activeOptionId = isOpen
    ? `${triggerId}-option-${SUPPORTED_LANGUAGES[highlightedIndex]?.id}`
    : undefined;

  return (
    <div ref={containerRef} className={cn('relative inline-block', className)}>
      <button
        ref={triggerRef}
        id={triggerId}
        type="button"
        role="combobox"
        disabled={disabled}
        aria-label="Linguagem de programação"
        aria-expanded={isOpen}
        aria-haspopup="listbox"
        aria-controls={listboxId}
        aria-activedescendant={activeOptionId}
        onClick={() => (isOpen ? closeMenu(false) : openMenu())}
        onKeyDown={handleKeyDown}
        className={cn(
          'group flex items-center gap-2 rounded-lg border bg-[#131416] py-1 pl-1.5 pr-2.5 text-left transition-all duration-200 focus:outline-none cursor-pointer',
          'disabled:cursor-not-allowed disabled:opacity-45',
          'focus-visible:border-[#4C7EFF]/80 focus-visible:ring-2 focus-visible:ring-[#4C7EFF]/20',
          isOpen
            ? 'border-[#4C7EFF]/80 bg-[#161920] ring-2 ring-[#4C7EFF]/20'
            : 'border-white/[0.1] hover:border-white/[0.2] hover:bg-[#17191E]',
        )}
      >
        <span
          aria-hidden="true"
          className={cn(
            'inline-flex h-5 min-w-[26px] items-center justify-center rounded border px-1 font-mono text-[10px] font-semibold tracking-wider transition-colors',
            selectedVisual.badgeClass,
          )}
        >
          {selectedDef.shortLabel}
        </span>

        <span className="font-mono text-xs font-medium text-[#F0F2F5]">
          {selectedDef.label}
        </span>

        <PixelIcon
          name="chevron-down"
          size={13}
          className={cn(
            'ml-0.5 shrink-0 text-[#98A0AD] transition-transform duration-200 group-hover:text-[#F0F2F5]',
            isOpen && 'rotate-180 text-[#F0F2F5]',
          )}
        />
      </button>

      {isOpen && (
        <div
          id={listboxId}
          role="listbox"
          aria-label="Linguagem de programação"
          className="animate-dropdown-in absolute left-0 top-full z-40 mt-2 min-w-[236px] rounded-xl border border-white/[0.12] bg-[#181B22]/98 p-1.5 shadow-[0_20px_44px_-14px_rgba(0,0,0,0.9),inset_0_1px_0_rgba(255,255,255,0.06)] backdrop-blur-md"
        >
          <div className="flex flex-col gap-1">
            {SUPPORTED_LANGUAGES.map((lang, index) => {
              const visual = LANGUAGE_VISUALS[lang.id];
              const isSelected = value === lang.id;
              const isHighlighted = highlightedIndex === index;

              return (
                <button
                  key={lang.id}
                  id={`${triggerId}-option-${lang.id}`}
                  type="button"
                  role="option"
                  aria-selected={isSelected}
                  onMouseEnter={() => setHighlightedIndex(index)}
                  onClick={() => selectLanguage(lang.id)}
                  className={cn(
                    'flex w-full items-center justify-between gap-3 rounded-lg border px-2 py-2 text-left transition-all duration-150 cursor-pointer focus:outline-none',
                    isSelected
                      ? visual.selectedRowClass
                      : isHighlighted
                        ? 'border-white/[0.08] bg-white/[0.06]'
                        : 'border-transparent hover:bg-white/[0.05]',
                  )}
                >
                  <span className="flex min-w-0 items-center gap-2.5">
                    <span
                      aria-hidden="true"
                      className={cn(
                        'inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md border font-mono text-[11px] font-semibold tracking-wider',
                        visual.badgeClass,
                      )}
                    >
                      {lang.shortLabel}
                    </span>

                    <span className="flex min-w-0 flex-col">
                      <span
                        className={cn(
                          'font-mono text-xs font-medium leading-tight',
                          isSelected
                            ? visual.selectedTextClass
                            : 'text-[#F0F2F5]',
                        )}
                      >
                        {lang.label}
                      </span>
                      <span className="mt-0.5 font-mono text-[10px] leading-snug text-[#8D96A5]">
                        .{lang.fileExtension} · {visual.runtimeHint}
                      </span>
                    </span>
                  </span>

                  <span className="flex h-4 w-4 shrink-0 items-center justify-center">
                    {isSelected && (
                      <PixelIcon
                        name="check"
                        size={14}
                        className={visual.checkClass}
                      />
                    )}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
