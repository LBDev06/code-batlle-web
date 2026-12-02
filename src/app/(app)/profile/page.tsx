'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import type { AvatarId, MatchHistoryItem } from '@/types';
import {
  AVATARS,
  changePasswordSchema,
  DIFFICULTY_CONFIG,
  formatCountdown,
  formatEloDelta,
  getRankTier,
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
  cn,
} from '@/components/ui';

type ProfileTab = 'history' | 'settings' | 'security';

export default function ProfilePage() {
  const { user, updateUserLocal } = useSession();
  const [activeTab, setActiveTab] = useState<ProfileTab>('history');
  const [history, setHistory] = useState<MatchHistoryItem[]>([]);
  const [historyPage, setHistoryPage] = useState(1);
  const [historyTotalPages, setHistoryTotalPages] = useState(1);
  const [profileMessage, setProfileMessage] = useState<string | null>(null);
  const [profileError, setProfileError] = useState<string | null>(null);
  const [passwordMessage, setPasswordMessage] = useState<string | null>(null);
  const [passwordError, setPasswordError] = useState<string | null>(null);

  const profileForm = useForm<UpdateProfileFormValues>({
    resolver: zodResolver(updateProfileSchema),
    defaultValues: {
      username: user?.username ?? '',
      email: user?.email ?? '',
      avatarId: user?.avatarId ?? 'cyber-knight',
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
  const currentAvatar =
    AVATARS.find((a) => a.id === user.avatarId) ?? AVATARS[0]!;
  const selectedAvatarId = profileForm.watch('avatarId');

  const handleUpdateProfile = async (values: UpdateProfileFormValues) => {
    setProfileMessage(null);
    setProfileError(null);
    try {
      const updated = await getProfileService().updateProfile(user.id, {
        username: values.username,
        email: values.email,
        avatarId: values.avatarId,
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
      {/* Header Stats Card */}
      <PixelCard
        variant="highlight"
        className="animate-reveal grid items-center gap-6 md:grid-cols-12"
      >
        <div className="flex items-center gap-4 md:col-span-5">
          <div className="flex h-14 w-14 items-center justify-center rounded-full border border-[#4C7EFF]/40 bg-[#4C7EFF]/10 text-2xl">
            <span aria-hidden="true">{currentAvatar.glyph}</span>
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="font-display text-2xl font-semibold tracking-tight text-[#F0F2F5]">
                {user.username}
              </h1>
              <PixelBadge variant={rankTier.badgeVariant}>
                {rankTier.label}
              </PixelBadge>
            </div>
            <p className="mt-0.5 text-xs text-[#98A0AD]">{user.email}</p>
          </div>
        </div>

        <dl className="grid grid-cols-2 gap-4 border-t border-white/[0.08] pt-5 sm:grid-cols-4 md:col-span-7 md:border-l md:border-t-0 md:pl-6 md:pt-0">
          <div>
            <dt className="text-xs text-[#666F7D]">ELO global</dt>
            <dd className="mt-1 font-mono text-xl font-semibold text-[#7CA3FF] tabular-nums">
              {user.elo}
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
        <PixelCard className="animate-tab-in max-w-xl space-y-5">
          <div>
            <h2 className="font-display text-lg font-semibold tracking-tight text-[#F0F2F5]">
              Dados do perfil
            </h2>
            <p className="mt-1 text-xs text-[#98A0AD]">
              Atualize seu username público, e-mail de recuperação ou avatar.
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
            className="space-y-4"
          >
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

            <div className="space-y-2">
              <span className="block text-xs font-medium text-[#98A0AD]">
                Avatar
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
