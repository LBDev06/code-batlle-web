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
    <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 space-y-6">
      {/* Header Stats Card */}
      <PixelCard variant="highlight" className="grid gap-6 md:grid-cols-12">
        <div className="flex items-center gap-4 md:col-span-5">
          <div className="flex h-16 w-16 items-center justify-center border-2 border-[#38BDF8] bg-[#0B0D14] text-3xl pixel-shadow-sm">
            <span aria-hidden="true">{currentAvatar.glyph}</span>
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="font-pixel text-xl text-[#F1F5F9]">
                {user.username}
              </h1>
              <PixelBadge variant={rankTier.badgeVariant}>
                {rankTier.label}
              </PixelBadge>
            </div>
            <p className="mt-1 text-xs text-[#94A3B8]">{user.email}</p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 md:col-span-7">
          <div className="border border-[#2A3248] bg-[#0B0D14] p-3">
            <p className="text-[11px] uppercase text-[#94A3B8]">ELO Global</p>
            <p className="mt-1 font-pixel text-lg text-[#38BDF8]">{user.elo}</p>
          </div>
          <div className="border border-[#2A3248] bg-[#0B0D14] p-3">
            <p className="text-[11px] uppercase text-[#94A3B8]">Vitórias</p>
            <p className="mt-1 font-pixel text-lg text-[#4ADE80]">
              {user.stats.wins}
            </p>
          </div>
          <div className="border border-[#2A3248] bg-[#0B0D14] p-3">
            <p className="text-[11px] uppercase text-[#94A3B8]">
              Derrotas / Empates
            </p>
            <p className="mt-1 font-pixel text-lg text-[#F1F5F9]">
              {user.stats.losses} / {user.stats.draws}
            </p>
          </div>
          <div className="border border-[#2A3248] bg-[#0B0D14] p-3">
            <p className="text-[11px] uppercase text-[#94A3B8]">Win Rate</p>
            <p className="mt-1 font-pixel text-lg text-[#C084FC]">
              {user.stats.winRate}%
            </p>
          </div>
        </div>
      </PixelCard>

      {/* Tabs */}
      <div
        role="tablist"
        aria-label="Seções do perfil"
        className="flex flex-wrap gap-2 border-b-2 border-[#2A3248] pb-3"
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
              'border-2 px-4 py-2 font-pixel text-xs uppercase tracking-wider transition-colors cursor-pointer',
              activeTab === tab.id
                ? 'border-[#38BDF8] bg-[#1A2030] text-[#38BDF8]'
                : 'border-[#2A3248] bg-[#131722] text-[#94A3B8] hover:text-[#F1F5F9]',
            )}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab: Match History */}
      {activeTab === 'history' && (
        <PixelCard noPadding className="overflow-hidden">
          {history.length === 0 ? (
            <div className="p-8 text-center space-y-3">
              <p className="font-pixel text-sm text-[#94A3B8]">
                NENHUMA PARTIDA REGISTRADA AINDA
              </p>
              <Link href="/lobby">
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
                    <tr className="border-b-2 border-[#2A3248] bg-[#1A2030] font-pixel text-[11px] uppercase text-[#94A3B8]">
                      <th className="px-4 py-3">Desafio</th>
                      <th className="px-4 py-3">Modo / Nível</th>
                      <th className="px-4 py-3">Oponente</th>
                      <th className="px-4 py-3">Resultado</th>
                      <th className="px-4 py-3 text-right">ELO</th>
                      <th className="px-4 py-3 text-right">Duração</th>
                      <th className="px-4 py-3 text-right">Revisão</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#2A3248]">
                    {history.map((item) => (
                      <tr
                        key={item.id}
                        className="hover:bg-[#1A2030]/60 transition-colors"
                      >
                        <td className="px-4 py-3 font-medium text-[#F1F5F9]">
                          {item.problemTitle}
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-1.5">
                            <PixelBadge
                              variant={item.mode === 'RANKED' ? 'cyan' : 'purple'}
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
                        <td className="px-4 py-3 text-[#94A3B8]">
                          {item.opponentUsername}{' '}
                          <span className="font-mono text-xs text-[#64748B]">
                            ({item.opponentElo})
                          </span>
                        </td>
                        <td className="px-4 py-3">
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
                            'px-4 py-3 text-right font-pixel text-xs',
                            item.eloDelta > 0
                              ? 'text-[#4ADE80]'
                              : item.eloDelta < 0
                                ? 'text-[#F87171]'
                                : 'text-[#64748B]',
                          )}
                        >
                          {formatEloDelta(item.eloDelta)}
                        </td>
                        <td className="px-4 py-3 text-right font-mono text-xs text-[#94A3B8]">
                          {formatCountdown(item.durationSeconds)}
                        </td>
                        <td className="px-4 py-3 text-right">
                          <Link
                            href={`/match/${item.id}`}
                            className="inline-flex items-center gap-1 text-xs font-semibold text-[#38BDF8] hover:underline"
                          >
                            Ver Diff
                            <PixelIcon name="chevron-right" size={12} />
                          </Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {historyTotalPages > 1 && (
                <div className="flex items-center justify-between border-t border-[#2A3248] bg-[#1A2030] px-4 py-3 text-xs">
                  <PixelButton
                    variant="secondary"
                    size="sm"
                    disabled={historyPage <= 1}
                    onClick={() => setHistoryPage((p) => Math.max(1, p - 1))}
                  >
                    Anterior
                  </PixelButton>
                  <span className="font-pixel text-[#94A3B8]">
                    PÁGINA {historyPage} DE {historyTotalPages}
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
        <PixelCard className="max-w-xl space-y-5">
          <div>
            <h2 className="font-pixel text-base text-[#F1F5F9]">
              DADOS DO PERFIL
            </h2>
            <p className="mt-1 text-xs text-[#94A3B8]">
              Atualize seu username público, e-mail de recuperação ou avatar
              pixelado.
            </p>
          </div>

          {profileMessage && (
            <div
              role="status"
              className="border-2 border-[#22C55E] bg-[#22C55E]/10 p-3 text-xs text-[#4ADE80]"
            >
              {profileMessage}
            </div>
          )}

          {profileError && (
            <div
              role="alert"
              className="border-2 border-[#EF4444] bg-[#EF4444]/10 p-3 text-xs text-[#F87171]"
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
              <span className="block text-xs font-semibold uppercase tracking-wider text-[#94A3B8]">
                Avatar Pixel
              </span>
              <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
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
                        'flex flex-col items-center gap-1 border-2 p-2.5 text-center transition-colors cursor-pointer',
                        selected
                          ? 'border-[#38BDF8] bg-[#1A2030]'
                          : 'border-[#2A3248] bg-[#0B0D14] hover:border-[#3D4966]',
                      )}
                    >
                      <span className="text-xl" aria-hidden="true">
                        {av.glyph}
                      </span>
                      <span className="truncate w-full text-[10px] text-[#94A3B8]">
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
        <PixelCard className="max-w-xl space-y-5">
          <div>
            <h2 className="font-pixel text-base text-[#F1F5F9]">
              ALTERAR SENHA
            </h2>
            <p className="mt-1 text-xs text-[#94A3B8]">
              Informe sua senha atual para definir uma nova senha de acesso.
            </p>
          </div>

          {passwordMessage && (
            <div
              role="status"
              className="border-2 border-[#22C55E] bg-[#22C55E]/10 p-3 text-xs text-[#4ADE80]"
            >
              {passwordMessage}
            </div>
          )}

          {passwordError && (
            <div
              role="alert"
              className="border-2 border-[#EF4444] bg-[#EF4444]/10 p-3 text-xs text-[#F87171]"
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
