'use client';

import React from 'react';
import type { UseFormReturn } from 'react-hook-form';
import {
  DIFFICULTY_CONFIG,
  DIFFICULTY_LIST,
  type CreateRoomFormValues,
  type JoinRoomFormValues,
} from '@/domain';
import {
  PixelBadge,
  PixelButton,
  PixelIcon,
  PixelInput,
  cn,
} from '@/components/ui';

interface PrivateRoomDockProps {
  createForm: UseFormReturn<CreateRoomFormValues>;
  joinForm: UseFormReturn<JoinRoomFormValues>;
  createError: string | null;
  joinError: string | null;
  onCreateRoom: (values: CreateRoomFormValues) => Promise<void>;
  onJoinRoom: (values: JoinRoomFormValues) => Promise<void>;
}

const DURATION_PRESETS = [15, 25, 45, 60] as const;

export function PrivateRoomDock({
  createForm,
  joinForm,
  createError,
  joinError,
  onCreateRoom,
  onJoinRoom,
}: PrivateRoomDockProps) {
  const watchedDuration = Number(createForm.watch('durationMinutes'));

  const handleSelectPreset = (minutes: number) => {
    createForm.setValue('durationMinutes', minutes, {
      shouldValidate: true,
      shouldDirty: true,
    });
  };

  const handleFillDemoCode = () => {
    joinForm.setValue('code', 'CB-7K9P', {
      shouldValidate: true,
      shouldDirty: true,
    });
  };

  return (
    <section
      aria-label="Salas privadas"
      className="relative overflow-hidden rounded-3xl border border-[#A47CF3]/25 bg-[#16181E] p-6 sm:p-7"
    >
      <span
        aria-hidden="true"
        className="absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-transparent via-[#A47CF3]/70 to-transparent"
      />

      <div className="space-y-6">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className="font-display text-xl font-semibold tracking-tight text-[#F0F2F5]">
              Salas privadas
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-[#98A0AD]">
              Monte um duelo sob medida para treinar ou desafiar alguém sem
              alterar seu ELO.
            </p>
          </div>
          <PixelBadge variant="purple" className="shrink-0">
            Amistosa sem ELO
          </PixelBadge>
        </div>

        {/* Create Private Room */}
        <form
          onSubmit={createForm.handleSubmit(onCreateRoom)}
          className="space-y-4 border-b border-white/[0.08] pb-6"
        >
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-medium text-[#F0F2F5]">
              Criar nova sala
            </h3>
            <div
              aria-label="Atalhos de duração"
              className="flex items-center gap-1"
            >
              {DURATION_PRESETS.map((minutes) => {
                const isSelected = watchedDuration === minutes;
                return (
                  <button
                    key={minutes}
                    type="button"
                    onClick={() => handleSelectPreset(minutes)}
                    className={cn(
                      'rounded-md border px-2 py-0.5 font-mono text-[11px] tabular-nums transition-colors cursor-pointer',
                      isSelected
                        ? 'border-[#A47CF3]/50 bg-[#A47CF3]/15 text-[#D2BDFF]'
                        : 'border-white/[0.08] bg-[#111318] text-[#98A0AD] hover:border-white/[0.16] hover:text-[#F0F2F5]',
                    )}
                  >
                    {minutes}m
                  </button>
                );
              })}
            </div>
          </div>

          {createError && (
            <p role="alert" className="text-xs text-[#FF8585]">
              {createError}
            </p>
          )}

          <div className="grid grid-cols-2 gap-3">
            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="room-difficulty"
                className="text-xs font-medium text-[#98A0AD]"
              >
                Dificuldade
              </label>
              <select
                id="room-difficulty"
                className="w-full rounded-lg border border-white/[0.1] bg-[#111318] px-3 py-2.5 text-sm text-[#F0F2F5] transition-all duration-200 hover:border-white/[0.18] focus:border-[#A47CF3]/80 focus:outline-none focus:ring-2 focus:ring-[#A47CF3]/20"
                {...createForm.register('difficulty')}
              >
                {DIFFICULTY_LIST.map((diff) => (
                  <option key={diff} value={diff}>
                    {DIFFICULTY_CONFIG[diff].label}
                  </option>
                ))}
              </select>
            </div>

            <PixelInput
              label="Tempo (min)"
              type="number"
              min={5}
              max={90}
              className="bg-[#111318] font-mono tabular-nums"
              error={createForm.formState.errors.durationMinutes?.message}
              {...createForm.register('durationMinutes')}
            />
          </div>

          <PixelButton
            type="submit"
            variant="purple"
            pixelFont
            fullWidth
            loading={createForm.formState.isSubmitting}
          >
            <PixelIcon name="users" size={15} />
            Criar Sala Privada
          </PixelButton>
        </form>

        {/* Join Private Room */}
        <form
          onSubmit={joinForm.handleSubmit(onJoinRoom)}
          className="space-y-3"
        >
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-xs font-medium text-[#F0F2F5]">
              Entrar em sala existente
            </h3>
            <button
              type="button"
              onClick={handleFillDemoCode}
              className="inline-flex items-center gap-1.5 rounded-full border border-white/[0.08] bg-[#111318] px-2.5 py-0.5 text-[11px] text-[#98A0AD] transition-colors hover:border-[#A47CF3]/40 hover:text-[#D2BDFF] cursor-pointer"
            >
              <span>Sala aberta</span>
              <span className="font-mono font-medium text-[#D2BDFF]">
                CB-7K9P
              </span>
            </button>
          </div>

          {joinError && (
            <p role="alert" className="text-xs text-[#FF8585]">
              {joinError}
            </p>
          )}

          <div className="flex items-start gap-2.5">
            <div className="flex-1">
              <PixelInput
                label="Código ou link da sala"
                placeholder="Ex: CB-7K9P"
                className="bg-[#111318] font-mono uppercase"
                error={joinForm.formState.errors.code?.message}
                {...joinForm.register('code')}
              />
            </div>
            <PixelButton
              type="submit"
              variant="secondary"
              className="mt-6"
              loading={joinForm.formState.isSubmitting}
            >
              Entrar
            </PixelButton>
          </div>
        </form>
      </div>
    </section>
  );
}
