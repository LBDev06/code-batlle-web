'use client';

import React, { useState } from 'react';
import type { AvatarId } from '@/types';
import { AVATARS } from '@/domain';
import { cn } from './cn';

export type UserAvatarSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl';
export type UserAvatarTone = 'default' | 'primary' | 'opponent';

export interface UserAvatarProps {
  avatarId: AvatarId;
  avatarUrl?: string | null;
  username?: string;
  size?: UserAvatarSize;
  tone?: UserAvatarTone;
  className?: string;
}

const SIZE_CLASSES: Record<UserAvatarSize, string> = {
  xs: 'h-6 w-6 text-xs',
  sm: 'h-9 w-9 text-base',
  md: 'h-10 w-10 text-lg',
  lg: 'h-12 w-12 text-xl',
  xl: 'h-20 w-20 text-3xl',
};

const TONE_CLASSES: Record<UserAvatarTone, string> = {
  default: 'border-white/[0.12] bg-[#1A1C20]',
  primary: 'border-[#4C7EFF]/45 bg-[#4C7EFF]/10',
  opponent: 'border-[#A47CF3]/45 bg-[#A47CF3]/10',
};

export function UserAvatar({
  avatarId,
  avatarUrl,
  username,
  size = 'md',
  tone = 'default',
  className,
}: UserAvatarProps) {
  const [failedUrl, setFailedUrl] = useState<string | null>(null);
  const avatarDef = AVATARS.find((a) => a.id === avatarId) ?? AVATARS[0]!;
  const hasValidPhoto = Boolean(avatarUrl) && failedUrl !== avatarUrl;

  return (
    <span
      className={cn(
        'relative inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full border select-none',
        SIZE_CLASSES[size],
        TONE_CLASSES[tone],
        className,
      )}
    >
      {hasValidPhoto && avatarUrl ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={avatarUrl}
          alt={username ? `Foto de perfil de ${username}` : 'Foto de perfil'}
          className="h-full w-full object-cover"
          onError={() => setFailedUrl(avatarUrl)}
        />
      ) : (
        <span aria-hidden="true">{avatarDef.glyph}</span>
      )}
    </span>
  );
}
