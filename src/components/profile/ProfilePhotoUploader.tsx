'use client';

import React, { useId, useRef, useState } from 'react';
import type { UserProfile } from '@/types';
import { PROFILE_PHOTO_ACCEPTED_TYPES } from '@/domain';
import { PixelButton, PixelIcon, UserAvatar, cn } from '@/components/ui';

export interface ProfilePhotoUploaderProps {
  user: UserProfile;
  onUpload: (file: File) => Promise<void>;
  onRemove: () => Promise<void>;
  isUploading?: boolean;
  isRemoving?: boolean;
  statusMessage?: string | null;
  errorMessage?: string | null;
}

const ACCEPTED_MIME_STRING = PROFILE_PHOTO_ACCEPTED_TYPES.join(',');

export function ProfilePhotoUploader({
  user,
  onUpload,
  onRemove,
  isUploading = false,
  isRemoving = false,
  statusMessage = null,
  errorMessage = null,
}: ProfilePhotoUploaderProps) {
  const inputId = useId();
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  const handleFileSelected = async (file: File | null | undefined) => {
    if (!file) return;
    await onUpload(file);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleInputChange = async (
    event: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const file = event.target.files?.[0];
    await handleFileSelected(file);
  };

  const handleDrop = async (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setIsDragging(false);
    const file = event.dataTransfer.files?.[0];
    await handleFileSelected(file);
  };

  const busy = isUploading || isRemoving;

  return (
    <div className="space-y-4">
      <div>
        <h3 className="font-display text-base font-semibold tracking-tight text-[#F0F2F5]">
          Foto de perfil
        </h3>
        <p className="mt-0.5 text-xs text-[#98A0AD]">
          Envie uma foto personalizada para aparecer na arena, ranking e salas
          privadas.
        </p>
      </div>

      {statusMessage && (
        <div
          role="status"
          className="rounded-xl border border-[#2ECC8F]/30 bg-[#2ECC8F]/10 p-3 text-xs text-[#48DCA3]"
        >
          {statusMessage}
        </div>
      )}

      {errorMessage && (
        <div
          role="alert"
          className="rounded-xl border border-[#F05A5A]/30 bg-[#F05A5A]/10 p-3 text-xs text-[#FF8585]"
        >
          {errorMessage}
        </div>
      )}

      <div
        onDragOver={(e) => {
          e.preventDefault();
          if (!busy) setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={(e) => {
          void handleDrop(e);
        }}
        className={cn(
          'flex flex-col gap-5 rounded-xl border border-dashed p-5 transition-all duration-200 sm:flex-row sm:items-center',
          isDragging
            ? 'border-[#4C7EFF]/70 bg-[#4C7EFF]/[0.08]'
            : 'border-white/[0.14] bg-[#131416]',
        )}
      >
        <UserAvatar
          avatarId={user.avatarId}
          avatarUrl={user.avatarUrl}
          username={user.username}
          size="xl"
          tone="primary"
        />

        <div className="flex-1 space-y-3">
          <div className="space-y-1">
            <p className="text-sm font-medium text-[#F0F2F5]">
              {user.avatarUrl
                ? 'Foto personalizada ativa'
                : 'Usando avatar padrão'}
            </p>
            <p className="text-xs text-[#666F7D]">
              Arraste uma imagem aqui ou selecione do dispositivo. Formatos
              PNG, JPG, WebP ou GIF até 2 MB.
            </p>
          </div>

          <input
            ref={fileInputRef}
            id={inputId}
            type="file"
            accept={ACCEPTED_MIME_STRING}
            disabled={busy}
            aria-label="Enviar foto de perfil"
            onChange={(e) => {
              void handleInputChange(e);
            }}
            className="sr-only"
          />

          <div className="flex flex-wrap items-center gap-2.5">
            <PixelButton
              type="button"
              variant="secondary"
              size="sm"
              loading={isUploading}
              disabled={busy}
              onClick={() => fileInputRef.current?.click()}
            >
              <PixelIcon name="upload" size={14} />
              {user.avatarUrl ? 'Trocar foto' : 'Enviar foto'}
            </PixelButton>

            {user.avatarUrl && (
              <PixelButton
                type="button"
                variant="ghost"
                size="sm"
                loading={isRemoving}
                disabled={busy}
                onClick={() => {
                  void onRemove();
                }}
                className="text-[#FF8585] hover:bg-[#F05A5A]/10 hover:text-[#FF9E9E]"
              >
                <PixelIcon name="trash" size={14} />
                Remover foto
              </PixelButton>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
