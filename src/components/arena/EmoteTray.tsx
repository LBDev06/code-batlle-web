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
      aria-label="Reações rápidas pixeladas"
      className="flex items-center gap-1 border border-[#2A3248] bg-[#0B0D14] p-1"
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
            'px-2 py-1 text-xs transition-colors cursor-pointer border border-transparent',
            emote.id === 'gg' ? 'font-pixel text-[10px] text-[#38BDF8]' : '',
            'hover:border-[#38BDF8] hover:bg-[#1A2030]',
            'disabled:opacity-40 disabled:cursor-not-allowed',
          )}
        >
          {emote.symbol}
        </button>
      ))}
    </div>
  );
}
