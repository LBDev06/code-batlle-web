'use client';

import React, { useEffect, useState } from 'react';
import type { EmoteId } from '@/types';
import { EMOTES } from '@/domain';
import { cn } from '@/components/ui';

export interface EmoteTrayProps {
  cooldownUntil: number;
  onSendEmote: (emoteId: EmoteId) => void;
  disabled?: boolean;
}

export function EmoteTray({
  cooldownUntil,
  onSendEmote,
  disabled = false,
}: EmoteTrayProps) {
  const [now, setNow] = useState(() => Date.now());
  const isCoolingDown = cooldownUntil > now;

  useEffect(() => {
    if (cooldownUntil <= Date.now()) return;
    setNow(Date.now());
    const remainingMs = cooldownUntil - Date.now();
    const timer = setTimeout(() => {
      setNow(Date.now());
    }, remainingMs + 20);
    return () => clearTimeout(timer);
  }, [cooldownUntil]);

  return (
    <div
      role="group"
      aria-label="Reações rápidas"
      className="flex items-center gap-0.5 rounded-full border border-white/[0.08] bg-[#131416] p-1"
    >
      {EMOTES.map((emote) => (
        <button
          key={emote.id}
          type="button"
          aria-label={emote.ariaLabel}
          title={emote.label}
          disabled={disabled || isCoolingDown}
          onClick={() => onSendEmote(emote.id)}
          className={cn(
            'flex h-7 min-w-7 items-center justify-center rounded-full px-2 text-xs transition-all duration-150 cursor-pointer active:scale-90',
            emote.id === 'gg'
              ? 'font-mono text-[11px] font-semibold text-[#7CA3FF]'
              : '',
            'hover:bg-white/[0.08]',
            'disabled:opacity-35 disabled:cursor-not-allowed disabled:active:scale-100',
          )}
        >
          {emote.symbol}
        </button>
      ))}
    </div>
  );
}
