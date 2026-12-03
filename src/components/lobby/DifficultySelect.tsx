'use client';

import React, { useEffect, useId, useRef, useState } from 'react';
import type { Difficulty } from '@/types';
import { DIFFICULTY_CONFIG, DIFFICULTY_LIST } from '@/domain';
import { PixelIcon, cn } from '@/components/ui';

export interface DifficultySelectProps {
  id?: string;
  label: string;
  value: Difficulty;
  onChange: (difficulty: Difficulty) => void;
  accent?: 'purple' | 'primary';
  disabled?: boolean;
  className?: string;
}

const DIFFICULTY_VISUALS: Record<
  Difficulty,
  {
    hint: string;
    bars: number;
    dotClass: string;
    dotHaloClass: string;
    barActiveClass: string;
    selectedRowClass: string;
    selectedTextClass: string;
    checkClass: string;
  }
> = {
  EASY: {
    hint: 'Arrays e lógica direta',
    bars: 1,
    dotClass: 'bg-[#2ECC8F]',
    dotHaloClass: 'ring-[#2ECC8F]/25',
    barActiveClass: 'bg-[#2ECC8F]',
    selectedRowClass: 'border-[#2ECC8F]/30 bg-[#2ECC8F]/[0.10]',
    selectedTextClass: 'text-[#48DCA3]',
    checkClass: 'text-[#48DCA3]',
  },
  MEDIUM: {
    hint: 'Hash maps, pilhas e ordenação',
    bars: 2,
    dotClass: 'bg-[#EAB34B]',
    dotHaloClass: 'ring-[#EAB34B]/25',
    barActiveClass: 'bg-[#EAB34B]',
    selectedRowClass: 'border-[#EAB34B]/30 bg-[#EAB34B]/[0.10]',
    selectedTextClass: 'text-[#F3C873]',
    checkClass: 'text-[#F3C873]',
  },
  HARD: {
    hint: 'DP, grafos e otimização',
    bars: 3,
    dotClass: 'bg-[#F05A5A]',
    dotHaloClass: 'ring-[#F05A5A]/25',
    barActiveClass: 'bg-[#F05A5A]',
    selectedRowClass: 'border-[#F05A5A]/30 bg-[#F05A5A]/[0.10]',
    selectedTextClass: 'text-[#FF8585]',
    checkClass: 'text-[#FF8585]',
  },
};

export function DifficultySelect({
  id,
  label,
  value,
  onChange,
  accent = 'purple',
  disabled = false,
  className,
}: DifficultySelectProps) {
  const generatedId = useId();
  const triggerId = id ?? generatedId;
  const labelId = `${triggerId}-label`;
  const listboxId = `${triggerId}-listbox`;

  const [isOpen, setIsOpen] = useState(false);
  const [highlightedIndex, setHighlightedIndex] = useState(() =>
    Math.max(0, DIFFICULTY_LIST.indexOf(value)),
  );

  const containerRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  const selectedMeta = DIFFICULTY_CONFIG[value] ?? DIFFICULTY_CONFIG.MEDIUM;
  const selectedVisual = DIFFICULTY_VISUALS[value] ?? DIFFICULTY_VISUALS.MEDIUM;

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
    setHighlightedIndex(Math.max(0, DIFFICULTY_LIST.indexOf(value)));
    setIsOpen(true);
  };

  const closeMenu = (restoreFocus = false) => {
    setIsOpen(false);
    if (restoreFocus) {
      triggerRef.current?.focus();
    }
  };

  const selectOption = (difficulty: Difficulty) => {
    onChange(difficulty);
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
          setHighlightedIndex((prev) => (prev + 1) % DIFFICULTY_LIST.length);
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
              (prev - 1 + DIFFICULTY_LIST.length) % DIFFICULTY_LIST.length,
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
          setHighlightedIndex(DIFFICULTY_LIST.length - 1);
        }
        break;
      }
      case 'Enter':
      case ' ': {
        event.preventDefault();
        if (!isOpen) {
          openMenu();
        } else {
          const picked = DIFFICULTY_LIST[highlightedIndex];
          if (picked) {
            selectOption(picked);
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

  const accentFocusClasses =
    accent === 'purple'
      ? 'focus-visible:border-[#A47CF3]/80 focus-visible:ring-2 focus-visible:ring-[#A47CF3]/20'
      : 'focus-visible:border-[#4C7EFF]/80 focus-visible:ring-2 focus-visible:ring-[#4C7EFF]/20';

  const accentOpenClasses =
    accent === 'purple'
      ? 'border-[#A47CF3]/80 ring-2 ring-[#A47CF3]/20'
      : 'border-[#4C7EFF]/80 ring-2 ring-[#4C7EFF]/20';

  return (
    <div ref={containerRef} className={cn('relative flex flex-col gap-1.5', className)}>
      <label
        id={labelId}
        htmlFor={triggerId}
        className="text-xs font-medium text-[#98A0AD]"
      >
        {label}
      </label>

      <button
        ref={triggerRef}
        id={triggerId}
        type="button"
        role="combobox"
        disabled={disabled}
        aria-labelledby={labelId}
        aria-expanded={isOpen}
        aria-haspopup="listbox"
        aria-controls={listboxId}
        aria-activedescendant={
          isOpen
            ? `${triggerId}-option-${DIFFICULTY_LIST[highlightedIndex]}`
            : undefined
        }
        onClick={() => (isOpen ? closeMenu(false) : openMenu())}
        onKeyDown={handleKeyDown}
        className={cn(
          'group flex w-full items-center justify-between gap-2 rounded-lg border bg-[#111318] px-3 py-2.5 text-left text-sm text-[#F0F2F5] transition-all duration-200 focus:outline-none cursor-pointer',
          'disabled:cursor-not-allowed disabled:opacity-45',
          accentFocusClasses,
          isOpen
            ? accentOpenClasses
            : 'border-white/[0.1] hover:border-white/[0.2] hover:bg-[#14171E]',
        )}
      >
        <span className="flex min-w-0 items-center gap-2.5">
          <span
            aria-hidden="true"
            className={cn(
              'h-2 w-2 shrink-0 rounded-full ring-4 transition-colors',
              selectedVisual.dotClass,
              selectedVisual.dotHaloClass,
            )}
          />
          <span className="truncate font-medium text-[#F0F2F5]">
            {selectedMeta.label}
          </span>
        </span>

        <PixelIcon
          name="chevron-down"
          size={15}
          className={cn(
            'shrink-0 text-[#98A0AD] transition-transform duration-200 group-hover:text-[#F0F2F5]',
            isOpen && 'rotate-180 text-[#F0F2F5]',
          )}
        />
      </button>

      {isOpen && (
        <div
          id={listboxId}
          role="listbox"
          aria-labelledby={labelId}
          className="animate-dropdown-in absolute left-0 top-full z-40 mt-2 w-full min-w-[230px] rounded-xl border border-white/[0.12] bg-[#181B22]/98 p-1.5 shadow-[0_20px_44px_-14px_rgba(0,0,0,0.9),inset_0_1px_0_rgba(255,255,255,0.06)] backdrop-blur-md"
        >
          <div className="flex flex-col gap-1">
            {DIFFICULTY_LIST.map((diff, index) => {
              const meta = DIFFICULTY_CONFIG[diff];
              const visual = DIFFICULTY_VISUALS[diff];
              const isSelected = value === diff;
              const isHighlighted = highlightedIndex === index;

              return (
                <button
                  key={diff}
                  id={`${triggerId}-option-${diff}`}
                  type="button"
                  role="option"
                  aria-selected={isSelected}
                  onMouseEnter={() => setHighlightedIndex(index)}
                  onClick={() => selectOption(diff)}
                  className={cn(
                    'flex w-full items-center justify-between gap-3 rounded-lg border px-2.5 py-2 text-left transition-all duration-150 cursor-pointer focus:outline-none',
                    isSelected
                      ? visual.selectedRowClass
                      : isHighlighted
                        ? 'border-white/[0.08] bg-white/[0.06]'
                        : 'border-transparent hover:bg-white/[0.05]',
                  )}
                >
                  <span className="flex min-w-0 items-start gap-2.5">
                    <span
                      aria-hidden="true"
                      className={cn(
                        'mt-1.5 h-2 w-2 shrink-0 rounded-full ring-4',
                        visual.dotClass,
                        visual.dotHaloClass,
                      )}
                    />
                    <span className="flex min-w-0 flex-col">
                      <span
                        className={cn(
                          'text-sm font-medium leading-tight',
                          isSelected
                            ? visual.selectedTextClass
                            : 'text-[#F0F2F5]',
                        )}
                      >
                        {meta.label}
                      </span>
                      <span className="mt-0.5 text-[11px] leading-snug text-[#8D96A5]">
                        {visual.hint}
                      </span>
                    </span>
                  </span>

                  <span className="flex shrink-0 items-center gap-2">
                    <span
                      aria-hidden="true"
                      className="flex items-center gap-0.5"
                    >
                      {[1, 2, 3].map((level) => (
                        <span
                          key={level}
                          className={cn(
                            'h-1.5 w-2 rounded-full transition-colors',
                            level <= visual.bars
                              ? visual.barActiveClass
                              : 'bg-white/[0.1]',
                          )}
                        />
                      ))}
                    </span>

                    <span className="flex h-4 w-4 items-center justify-center">
                      {isSelected && (
                        <PixelIcon
                          name="check"
                          size={14}
                          className={visual.checkClass}
                        />
                      )}
                    </span>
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
