'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import type { AvatarId, MatchHistoryItem, SupportedLanguage } from '@/types';
import {
  AVATARS,
  changePasswordSchema,
  DIFFICULTY_CONFIG,
  formatCountdown,
  formatEloDelta,
  getLanguageDefinition,
  getRankTier,
  PROFILE_BIO_MAX_LENGTH,
  PROFILE_PHOTO_ACCEPTED_TYPES,
  SUPPORTED_LANGUAGES,
  updateProfileSchema,
  type ChangePasswordFormValues,
  type UpdateProfileFormValues,
} from '@/domain';
import { ApiClientError, getProfileService } from '@/services';
import { useSession } from '@/stores/session-store';
import {
  PixelBadge,
  PixelButton,
  PixelCard,
  PixelIcon,
  PixelInput,
  UserAvatar,
  cn,
} from '@/components/ui';
import { ProfilePhotoUploader } from '@/components/profile/ProfilePhotoUploader';
import { ProfileInsightsGrid } from '@/components/profile/ProfileInsightsGrid';

type ProfileTab = 'history' | 'settings' | 'security';

function formatMemberSince(isoDate: string): string {
  const parsed = new Date(isoDate);
  if (Number.isNaN(parsed.getTime())) return 'Temporada 01';
  return new Intl.DateTimeFormat('pt-BR', {
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(parsed);
}

export default function ProfilePage() {
  const { user, updateUserLocal } = useSession();
  const quickPhotoInputRef = useRef<HTMLInputElement | null>(null);
  const [activeTab, setActiveTab] = useState<ProfileTab>('history');
  const [history, setHistory] = useState<MatchHistoryItem[]>([]);
  const [historyPage, setHistoryPage] = useState(1);
  const [historyTotalPages, setHistoryTotalPages] = useState(1);
  const [profileMessage, setProfileMessage] = useState<string | null>(null);
  const [profileError, setProfileError] = useState<string | null>(null);
  const [photoMessage, setPhotoMessage] = useState<string | null>(null);
  const [photoError, setPhotoError] = useState<string | null>(null);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [removingPhoto, setRemovingPhoto] = useState(false);
  const [passwordMessage, setPasswordMessage] = useState<string | null>(null);
  const [passwordError, setPasswordError] = useState<string | null>(null);

  const profileForm = useForm<UpdateProfileFormValues>({
    resolver: zodResolver(updateProfileSchema),
    defaultValues: {
      username: user?.username ?? '',
      email: user?.email ?? '',
      avatarId: user?.avatarId ?? 'cyber-knight',
      bio: user?.bio ?? '',
      favoriteLanguage: user?.favoriteLanguage ?? '',
      location: user?.location ?? '',
      githubUsername: user?.githubUsername ?? '',
    },
  });

  const passwordForm = useForm<ChangePasswordFormValues>({
    resolver: zodResolver(changePasswordSchema),
    defaultValues: {
      currentPassword: '',
      newPassword: '',
      confirmPassword: '',
    },
  });

  useEffect(() => {
    if (!user) return;
    profileForm.reset({
      username: user.username,
      email: user.email,
      avatarId: user.avatarId,
      bio: user.bio ?? '',
      favoriteLanguage: user.favoriteLanguage ?? '',
      location: user.location ?? '',
      githubUsername: user.githubUsername ?? '',
    });
  }, [user, profileForm]);

  useEffect(() => {
    if (!user) return;
    let active = true;
    async function loadHistory() {
      if (!user) return;
      const response = await getProfileService().getMatchHistory(
        user.id,
        historyPage,
        8,
      );
      if (!active) return;
      setHistory(response.items);
      setHistoryTotalPages(response.totalPages);
    }
    void loadHistory();
    return () => {
      active = false;
    };
  }, [user, historyPage]);

  if (!user) return null;

  const rankTier = getRankTier(user.elo);
  const selectedAvatarId = profileForm.watch('avatarId');
  const selectedFavoriteLanguage = profileForm.watch('favoriteLanguage') ?? '';
  const bioValue = profileForm.watch('bio') ?? '';
  const favoriteLanguageDef = user.favoriteLanguage
    ? getLanguageDefinition(user.favoriteLanguage)
    : null;

  const handleUploadPhoto = async (file: File) => {
    setPhotoMessage(null);
    setPhotoError(null);
    setUploadingPhoto(true);
    try {
      const updated = await getProfileService().uploadAvatar(user.id, file);
      updateUserLocal(updated);
      setPhotoMessage('Foto de perfil atualizada com sucesso!');
    } catch (err) {
      setPhotoError(
        err instanceof ApiClientError
          ? err.message
          : 'Não foi possível enviar a foto de perfil.',
      );
    } finally {
      setUploadingPhoto(false);
    }
  };

  const handleRemovePhoto = async () => {
    setPhotoMessage(null);
    setPhotoError(null);
    setRemovingPhoto(true);
    try {
      const updated = await getProfileService().removeAvatar(user.id);
      updateUserLocal(updated);
      setPhotoMessage('Foto removida. Avatar padrão restaurado.');
    } catch (err) {
      setPhotoError(
        err instanceof ApiClientError
          ? err.message
          : 'Não foi possível remover a foto de perfil.',
      );
    } finally {
      setRemovingPhoto(false);
    }
  };

  const handleUpdateProfile = async (values: UpdateProfileFormValues) => {
    setProfileMessage(null);
    setProfileError(null);
    try {
      const favoriteLanguage: SupportedLanguage | null =
        values.favoriteLanguage && values.favoriteLanguage.length > 0
          ? (values.favoriteLanguage as SupportedLanguage)
          : null;

      const updated = await getProfileService().updateProfile(user.id, {
        username: values.username,
        email: values.email,
        avatarId: values.avatarId,
        bio: values.bio ?? '',
        favoriteLanguage,
        location: values.location ?? '',
        githubUsername: values.githubUsername ?? '',
      });
      updateUserLocal(updated);
      setProfileMessage('Perfil atualizado com sucesso!');
    } catch (err) {
      setProfileError(
        err instanceof ApiClientError
          ? err.message
          : 'Erro ao atualizar perfil.',
      );
    }
  };

  const handleChangePassword = async (values: ChangePasswordFormValues) => {
    setPasswordMessage(null);
    setPasswordError(null);
    try {
      const response = await getProfileService().changePassword(user.id, {
        currentPassword: values.currentPassword,
        newPassword: values.newPassword,
      });
      setPasswordMessage(response.message);
      passwordForm.reset();
    } catch (err) {
      setPasswordError(
        err instanceof ApiClientError
          ? err.message
          : 'Não foi possível alterar a senha.',
      );
    }
  };

  return (
    <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6 space-y-8">
      {/* Comprehensive Profile Hero Card */}
      <PixelCard variant="highlight" className="animate-reveal space-y-6">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
            {/* Avatar with quick photo upload trigger */}
            <div className="relative w-fit shrink-0">
              <UserAvatar
                avatarId={user.avatarId}
                avatarUrl={user.avatarUrl}
                username={user.username}
                size="xl"
                tone="primary"
              />
              <input
                ref={quickPhotoInputRef}
                type="file"
                accept={PROFILE_PHOTO_ACCEPTED_TYPES.join(',')}
                aria-label="Trocar foto de perfil rapidamente"
                className="sr-only"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) {
                    void handleUploadPhoto(file);
                  }
                  e.target.value = '';
                }}
              />
              <button
                type="button"
                disabled={uploadingPhoto}
                onClick={() => quickPhotoInputRef.current?.click()}
                aria-label="Alterar foto de perfil"
                title="Enviar nova foto de perfil"
                className="absolute -bottom-1 -right-1 flex h-8 w-8 items-center justify-center rounded-full border border-white/[0.16] bg-[#1A1C20] text-[#F0F2F5] shadow-md transition-all duration-200 hover:border-[#4C7EFF]/70 hover:bg-[#22252B] hover:text-[#7CA3FF] active:scale-95 cursor-pointer disabled:opacity-50"
              >
                <PixelIcon name="camera" size={14} />
              </button>
            </div>

            <div className="space-y-2.5">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="font-display text-2xl font-semibold tracking-tight text-[#F0F2F5]">
                  {user.username}
                </h1>
                <PixelBadge variant={rankTier.badgeVariant}>
                  {rankTier.label}
                </PixelBadge>
                {user.stats.currentWinStreak > 0 && (
                  <PixelBadge
                    variant="amber"
                    className="gap-1 font-mono tabular-nums"
                  >
                    <PixelIcon name="flame" size={11} />
                    {user.stats.currentWinStreak} seguidas
                  </PixelBadge>
                )}
              </div>

              {user.bio ? (
                <p className="max-w-2xl text-sm leading-relaxed text-[#C5CBD6]">
                  {user.bio}
                </p>
              ) : (
                <p className="text-xs text-[#666F7D]">
                  Nenhuma bio cadastrada ainda.{' '}
                  <button
                    type="button"
                    onClick={() => setActiveTab('settings')}
                    className="font-medium text-[#7CA3FF] hover:underline cursor-pointer"
                  >
                    Adicionar bio
                  </button>
                </p>
              )}

              {/* Metadata Pills */}
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-[#98A0AD]">
                <span>{user.email}</span>
                {favoriteLanguageDef && (
                  <span className="inline-flex items-center gap-1.5 text-[#DCE1EA]">
                    <PixelIcon
                      name="code"
                      size={13}
                      className="text-[#7CA3FF]"
                    />
                    {favoriteLanguageDef.label}
                  </span>
                )}
                {user.location && (
                  <span className="inline-flex items-center gap-1.5">
                    <PixelIcon
                      name="map-pin"
                      size={13}
                      className="text-[#666F7D]"
                    />
                    {user.location}
                  </span>
                )}
                {user.githubUsername && (
                  <a
                    href={`https://github.com/${encodeURIComponent(user.githubUsername)}`}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 text-[#98A0AD] transition-colors hover:text-[#F0F2F5]"
                  >
                    <PixelIcon
                      name="github"
                      size={13}
                      className="text-[#666F7D]"
                    />
                    @{user.githubUsername}
                  </a>
                )}
                <span className="inline-flex items-center gap-1.5 text-[#666F7D]">
                  <PixelIcon name="calendar" size={13} />
                  Membro desde {formatMemberSince(user.createdAt)}
                </span>
              </div>
            </div>
          </div>

          <PixelButton
            type="button"
            variant="secondary"
            size="sm"
            onClick={() => setActiveTab('settings')}
            className="shrink-0 self-start"
          >
            Personalizar perfil
          </PixelButton>
        </div>

        {/* Inline feedback when photo is uploaded from header while on another tab */}
        {activeTab !== 'settings' && photoMessage && (
          <div
            role="status"
            className="rounded-xl border border-[#2ECC8F]/30 bg-[#2ECC8F]/10 px-3.5 py-2.5 text-xs text-[#48DCA3]"
          >
            {photoMessage}
          </div>
        )}
        {activeTab !== 'settings' && photoError && (
          <div
            role="alert"
            className="rounded-xl border border-[#F05A5A]/30 bg-[#F05A5A]/10 px-3.5 py-2.5 text-xs text-[#FF8585]"
          >
            {photoError}
          </div>
        )}

        {/* Primary KPI Rail */}
        <dl className="grid grid-cols-2 gap-4 border-t border-white/[0.08] pt-5 sm:grid-cols-3 lg:grid-cols-5">
          <div>
            <dt className="text-xs text-[#666F7D]">ELO global</dt>
            <dd className="mt-1 font-mono text-xl font-semibold text-[#7CA3FF] tabular-nums">
              {user.elo}
            </dd>
          </div>
          <div>
            <dt className="inline-flex items-center gap-1 text-xs text-[#666F7D]">
              <PixelIcon name="flame" size={12} className="text-[#F3C873]" />
              Melhor sequência
            </dt>
            <dd className="mt-1 font-mono text-xl font-semibold text-[#F3C873] tabular-nums">
              {user.stats.bestWinStreak}{' '}
              <span className="text-xs font-normal text-[#98A0AD]">
                {user.stats.bestWinStreak === 1 ? 'vitória' : 'vitórias'}
              </span>
            </dd>
          </div>
          <div>
            <dt className="text-xs text-[#666F7D]">Vitórias</dt>
            <dd className="mt-1 font-mono text-xl font-semibold text-[#48DCA3] tabular-nums">
              {user.stats.wins}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-[#666F7D]">Derrotas / Empates</dt>
            <dd className="mt-1 font-mono text-xl font-semibold text-[#F0F2F5] tabular-nums">
              {user.stats.losses} / {user.stats.draws}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-[#666F7D]">Aproveitamento</dt>
            <dd className="mt-1 font-mono text-xl font-semibold text-[#BEA0F9] tabular-nums">
              {user.stats.winRate}%
            </dd>
          </div>
        </dl>
      </PixelCard>

      {/* Comprehensive Performance Insights Strip */}
      <ProfileInsightsGrid user={user} recentHistory={history} />

      {/* Segmented Tabs */}
      <div
        role="tablist"
        aria-label="Seções do perfil"
        className="inline-flex flex-wrap gap-1 rounded-xl border border-white/[0.08] bg-[#1A1C20] p-1"
      >
        {[
          { id: 'history' as const, label: 'Histórico de Partidas' },
          { id: 'settings' as const, label: 'Editar Perfil' },
          { id: 'security' as const, label: 'Alterar Senha' },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={activeTab === tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={cn(
              'rounded-lg px-4 py-2 text-xs font-medium transition-all duration-200 cursor-pointer',
              activeTab === tab.id
                ? 'bg-white/[0.09] text-[#F0F2F5] shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]'
                : 'text-[#98A0AD] hover:text-[#F0F2F5]',
            )}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab: Match History */}
      {activeTab === 'history' && (
        <PixelCard noPadding className="animate-tab-in overflow-hidden">
          {history.length === 0 ? (
            <div className="p-10 text-center space-y-4">
              <p className="text-sm text-[#98A0AD]">
                Nenhuma partida registrada ainda.
              </p>
              <Link href="/lobby" className="inline-block">
                <PixelButton variant="primary" size="sm">
                  Disputar primeiro duelo
                </PixelButton>
              </Link>
            </div>
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="border-b border-white/[0.07] text-xs font-medium text-[#666F7D]">
                      <th className="px-5 py-3.5 font-medium">Desafio</th>
                      <th className="px-5 py-3.5 font-medium">Modo / Nível</th>
                      <th className="px-5 py-3.5 font-medium">Oponente</th>
                      <th className="px-5 py-3.5 font-medium">Resultado</th>
                      <th className="px-5 py-3.5 text-right font-medium">
                        ELO
                      </th>
                      <th className="px-5 py-3.5 text-right font-medium">
                        Duração
                      </th>
                      <th className="px-5 py-3.5 text-right font-medium">
                        Revisão
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/[0.06]">
                    {history.map((item) => (
                      <tr
                        key={item.id}
                        className="transition-colors duration-150 hover:bg-white/[0.03]"
                      >
                        <td className="px-5 py-3.5 font-medium text-[#F0F2F5]">
                          {item.problemTitle}
                        </td>
                        <td className="px-5 py-3.5">
                          <div className="flex items-center gap-1.5">
                            <PixelBadge
                              variant={
                                item.mode === 'RANKED' ? 'cyan' : 'purple'
                              }
                            >
                              {item.mode === 'RANKED' ? 'Ranqueada' : 'Privada'}
                            </PixelBadge>
                            <PixelBadge
                              variant={
                                DIFFICULTY_CONFIG[item.difficulty].badgeVariant
                              }
                            >
                              {DIFFICULTY_CONFIG[item.difficulty].label}
                            </PixelBadge>
                          </div>
                        </td>
                        <td className="px-5 py-3.5 text-[#98A0AD]">
                          {item.opponentUsername}{' '}
                          <span className="font-mono text-xs text-[#666F7D] tabular-nums">
                            ({item.opponentElo})
                          </span>
                        </td>
                        <td className="px-5 py-3.5">
                          <PixelBadge
                            variant={
                              item.outcome === 'WIN'
                                ? 'emerald'
                                : item.outcome === 'LOSS'
                                  ? 'red'
                                  : 'amber'
                            }
                          >
                            {item.outcome === 'WIN'
                              ? 'Vitória'
                              : item.outcome === 'LOSS'
                                ? 'Derrota'
                                : 'Empate'}
                          </PixelBadge>
                        </td>
                        <td
                          className={cn(
                            'px-5 py-3.5 text-right font-mono text-xs font-medium tabular-nums',
                            item.eloDelta > 0
                              ? 'text-[#48DCA3]'
                              : item.eloDelta < 0
                                ? 'text-[#FF8585]'
                                : 'text-[#666F7D]',
                          )}
                        >
                          {formatEloDelta(item.eloDelta)}
                        </td>
                        <td className="px-5 py-3.5 text-right font-mono text-xs text-[#98A0AD] tabular-nums">
                          {formatCountdown(item.durationSeconds)}
                        </td>
                        <td className="px-5 py-3.5 text-right">
                          <Link
                            href={`/match/${item.id}`}
                            className="inline-flex items-center gap-1 text-xs font-medium text-[#7CA3FF] transition-colors hover:text-[#A3BFFF]"
                          >
                            Ver Diff
                            <PixelIcon name="chevron-right" size={13} />
                          </Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {historyTotalPages > 1 && (
                <div className="flex items-center justify-between border-t border-white/[0.07] bg-[#181A1F] px-5 py-3 text-xs">
                  <PixelButton
                    variant="secondary"
                    size="sm"
                    disabled={historyPage <= 1}
                    onClick={() => setHistoryPage((p) => Math.max(1, p - 1))}
                  >
                    Anterior
                  </PixelButton>
                  <span className="font-mono text-[#98A0AD] tabular-nums">
                    Página {historyPage} de {historyTotalPages}
                  </span>
                  <PixelButton
                    variant="secondary"
                    size="sm"
                    disabled={historyPage >= historyTotalPages}
                    onClick={() =>
                      setHistoryPage((p) => Math.min(historyTotalPages, p + 1))
                    }
                  >
                    Próxima
                  </PixelButton>
                </div>
              )}
            </>
          )}
        </PixelCard>
      )}

      {/* Tab: Edit Profile */}
      {activeTab === 'settings' && (
        <PixelCard className="animate-tab-in max-w-3xl space-y-7">
          {/* Profile Photo Uploader */}
          <ProfilePhotoUploader
            user={user}
            onUpload={handleUploadPhoto}
            onRemove={handleRemovePhoto}
            isUploading={uploadingPhoto}
            isRemoving={removingPhoto}
            statusMessage={photoMessage}
            errorMessage={photoError}
          />

          <div className="border-t border-white/[0.08] pt-6 space-y-5">
            <div>
              <h2 className="font-display text-lg font-semibold tracking-tight text-[#F0F2F5]">
                Dados e bio do perfil
              </h2>
              <p className="mt-1 text-xs text-[#98A0AD]">
                Personalize como outros competidores enxergam você no ranking e
                nos duelos.
              </p>
            </div>

            {profileMessage && (
              <div
                role="status"
                className="rounded-xl border border-[#2ECC8F]/30 bg-[#2ECC8F]/10 p-3.5 text-xs text-[#48DCA3]"
              >
                {profileMessage}
              </div>
            )}

            {profileError && (
              <div
                role="alert"
                className="rounded-xl border border-[#F05A5A]/30 bg-[#F05A5A]/10 p-3.5 text-xs text-[#FF8585]"
              >
                {profileError}
              </div>
            )}

            <form
              onSubmit={profileForm.handleSubmit(handleUpdateProfile)}
              noValidate
              className="space-y-5"
            >
              <div className="grid gap-4 sm:grid-cols-2">
                <PixelInput
                  label="Username"
                  error={profileForm.formState.errors.username?.message}
                  {...profileForm.register('username')}
                />

                <PixelInput
                  label="E-mail de recuperação"
                  type="email"
                  error={profileForm.formState.errors.email?.message}
                  {...profileForm.register('email')}
                />
              </div>

              {/* Bio Textarea */}
              <div className="flex flex-col gap-1.5">
                <div className="flex items-center justify-between">
                  <label
                    htmlFor="profile-bio"
                    className="text-xs font-medium text-[#98A0AD]"
                  >
                    Bio
                  </label>
                  <span
                    className={cn(
                      'font-mono text-[11px] tabular-nums',
                      bioValue.length > PROFILE_BIO_MAX_LENGTH
                        ? 'text-[#FF8585]'
                        : 'text-[#666F7D]',
                    )}
                  >
                    {bioValue.length} / {PROFILE_BIO_MAX_LENGTH}
                  </span>
                </div>
                <textarea
                  id="profile-bio"
                  rows={3}
                  maxLength={PROFILE_BIO_MAX_LENGTH + 20}
                  placeholder="Conte sua stack, algoritmos favoritos e estilo nos duelos 1v1..."
                  aria-invalid={Boolean(profileForm.formState.errors.bio)}
                  className={cn(
                    'w-full resize-none rounded-lg border bg-[#131416] px-3.5 py-2.5 text-sm text-[#F0F2F5] placeholder:text-[#666F7D] transition-all duration-200',
                    'focus:outline-none focus:border-[#4C7EFF]/80 focus:ring-2 focus:ring-[#4C7EFF]/20',
                    profileForm.formState.errors.bio
                      ? 'border-[#F05A5A]/70 focus:border-[#F05A5A] focus:ring-[#F05A5A]/20'
                      : 'border-white/[0.1] hover:border-white/[0.18]',
                  )}
                  {...profileForm.register('bio')}
                />
                {profileForm.formState.errors.bio?.message ? (
                  <p role="alert" className="text-xs text-[#FF8585]">
                    {profileForm.formState.errors.bio.message}
                  </p>
                ) : (
                  <p className="text-xs text-[#666F7D]">
                    Exibida em destaque no topo do seu perfil público.
                  </p>
                )}
              </div>

              {/* Favorite Language */}
              <div className="space-y-2">
                <span className="block text-xs font-medium text-[#98A0AD]">
                  Linguagem principal
                </span>
                <div className="flex flex-wrap gap-2">
                  {[
                    ...SUPPORTED_LANGUAGES.map((lang) => ({
                      id: lang.id as '' | SupportedLanguage,
                      label: lang.label,
                    })),
                    { id: '' as const, label: 'Não definir' },
                  ].map((option) => {
                    const selected = selectedFavoriteLanguage === option.id;
                    return (
                      <button
                        key={option.id || 'none'}
                        type="button"
                        aria-pressed={selected}
                        onClick={() =>
                          profileForm.setValue('favoriteLanguage', option.id, {
                            shouldDirty: true,
                          })
                        }
                        className={cn(
                          'rounded-lg border px-3 py-1.5 text-xs font-medium transition-all duration-200 cursor-pointer',
                          selected
                            ? 'border-[#4C7EFF]/60 bg-[#4C7EFF]/12 text-[#F0F2F5]'
                            : 'border-white/[0.08] bg-[#131416] text-[#98A0AD] hover:border-white/[0.16] hover:text-[#F0F2F5]',
                        )}
                      >
                        {option.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <PixelInput
                  label="Localização"
                  placeholder="Ex: São Paulo, BR"
                  error={profileForm.formState.errors.location?.message}
                  {...profileForm.register('location')}
                />

                <PixelInput
                  label="GitHub"
                  placeholder="Ex: pixel-dev"
                  helperText="Apenas o nome de usuário (sem @ ou URL)."
                  error={profileForm.formState.errors.githubUsername?.message}
                  {...profileForm.register('githubUsername')}
                />
              </div>

              <div className="space-y-2">
                <span className="block text-xs font-medium text-[#98A0AD]">
                  Avatar padrão (usado quando não há foto personalizada)
                </span>
                <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-6">
                  {AVATARS.map((av) => {
                    const selected = selectedAvatarId === av.id;
                    return (
                      <button
                        key={av.id}
                        type="button"
                        onClick={() =>
                          profileForm.setValue('avatarId', av.id as AvatarId, {
                            shouldDirty: true,
                          })
                        }
                        aria-label={av.label}
                        aria-pressed={selected}
                        className={cn(
                          'flex flex-col items-center gap-1.5 rounded-xl border p-3 text-center transition-all duration-200 cursor-pointer active:scale-95',
                          selected
                            ? 'border-[#4C7EFF]/60 bg-[#4C7EFF]/12'
                            : 'border-white/[0.08] bg-[#131416] hover:border-white/[0.16]',
                        )}
                      >
                        <span className="text-xl" aria-hidden="true">
                          {av.glyph}
                        </span>
                        <span className="w-full truncate text-[11px] text-[#98A0AD]">
                          {av.label.split(' ')[0]}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <PixelButton
                type="submit"
                variant="primary"
                pixelFont
                loading={profileForm.formState.isSubmitting}
              >
                Salvar Alterações
              </PixelButton>
            </form>
          </div>
        </PixelCard>
      )}

      {/* Tab: Change Password */}
      {activeTab === 'security' && (
        <PixelCard className="animate-tab-in max-w-xl space-y-5">
          <div>
            <h2 className="font-display text-lg font-semibold tracking-tight text-[#F0F2F5]">
              Alterar senha
            </h2>
            <p className="mt-1 text-xs text-[#98A0AD]">
              Informe sua senha atual para definir uma nova senha de acesso.
            </p>
          </div>

          {passwordMessage && (
            <div
              role="status"
              className="rounded-xl border border-[#2ECC8F]/30 bg-[#2ECC8F]/10 p-3.5 text-xs text-[#48DCA3]"
            >
              {passwordMessage}
            </div>
          )}

          {passwordError && (
            <div
              role="alert"
              className="rounded-xl border border-[#F05A5A]/30 bg-[#F05A5A]/10 p-3.5 text-xs text-[#FF8585]"
            >
              {passwordError}
            </div>
          )}

          <form
            onSubmit={passwordForm.handleSubmit(handleChangePassword)}
            noValidate
            className="space-y-4"
          >
            <PixelInput
              label="Senha atual"
              type="password"
              error={passwordForm.formState.errors.currentPassword?.message}
              {...passwordForm.register('currentPassword')}
            />

            <PixelInput
              label="Nova senha"
              type="password"
              error={passwordForm.formState.errors.newPassword?.message}
              {...passwordForm.register('newPassword')}
            />

            <PixelInput
              label="Confirmar nova senha"
              type="password"
              error={passwordForm.formState.errors.confirmPassword?.message}
              {...passwordForm.register('confirmPassword')}
            />

            <PixelButton
              type="submit"
              variant="purple"
              pixelFont
              loading={passwordForm.formState.isSubmitting}
            >
              Atualizar Senha
            </PixelButton>
          </form>
        </PixelCard>
      )}
    </main>
  );
}
