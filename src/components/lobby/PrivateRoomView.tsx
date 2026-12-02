'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import type { Difficulty, PrivateRoom } from '@/types';
import {
  AVATARS,
  DIFFICULTY_CONFIG,
  DIFFICULTY_LIST,
  PRIVATE_ROOM_MAX_MINUTES,
  PRIVATE_ROOM_MIN_MINUTES,
} from '@/domain';
import { ApiClientError, getLobbyService } from '@/services';
import { useSession } from '@/stores/session-store';
import {
  PixelBadge,
  PixelButton,
  PixelCard,
  PixelIcon,
  PixelInput,
} from '@/components/ui';

export function PrivateRoomView({ code }: { code: string }) {
  const router = useRouter();
  const { user, setPendingBattle } = useSession();

  const [room, setRoom] = useState<PrivateRoom | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [copiedTarget, setCopiedTarget] = useState<'code' | 'link' | null>(
    null,
  );
  const [configDifficulty, setConfigDifficulty] =
    useState<Difficulty>('MEDIUM');
  const [configDuration, setConfigDuration] = useState<number>(25);
  const [savingConfig, setSavingConfig] = useState(false);
  const [actionMessage, setActionMessage] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    async function loadRoom() {
      setLoading(true);
      setError(null);
      try {
        const fetched = await getLobbyService().getRoom(code);
        if (!active) return;
        setRoom(fetched);
        setConfigDifficulty(fetched.difficulty);
        setConfigDuration(fetched.durationMinutes);
      } catch (err) {
        if (!active) return;
        setError(
          err instanceof ApiClientError
            ? err.message
            : 'Erro ao carregar sala privada.',
        );
      } finally {
        if (active) setLoading(false);
      }
    }
    void loadRoom();
    return () => {
      active = false;
    };
  }, [code]);

  if (!user) return null;

  if (loading) {
    return (
      <main className="mx-auto max-w-4xl px-4 py-16 text-center text-sm text-[#98A0AD]">
        Carregando sala privada...
      </main>
    );
  }

  if (error || !room) {
    return (
      <main className="mx-auto max-w-xl px-4 py-14">
        <PixelCard variant="danger" className="space-y-4 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border border-[#F05A5A]/30 bg-[#F05A5A]/12 text-[#FF8585]">
            <PixelIcon name="alert" size={22} />
          </div>
          <h1 className="font-display text-xl font-semibold tracking-tight text-[#F0F2F5]">
            Sala não encontrada
          </h1>
          <p className="text-sm text-[#98A0AD]">
            {error ?? 'Verifique o código informado e tente novamente.'}
          </p>
          <div className="pt-1">
            <Link href="/lobby">
              <PixelButton variant="primary">Voltar ao lobby</PixelButton>
            </Link>
          </div>
        </PixelCard>
      </main>
    );
  }

  const isHost = room.hostId === user.id;
  const currentPlayer = room.players.find((p) => p.userId === user.id);
  const allReady =
    room.players.length === 2 && room.players.every((p) => p.isReady);

  const handleCopy = async (target: 'code' | 'link') => {
    const text =
      target === 'code'
        ? room.code
        : typeof window !== 'undefined'
          ? `${window.location.origin}/room/${room.code}`
          : `/room/${room.code}`;

    try {
      await navigator.clipboard.writeText(text);
      setCopiedTarget(target);
      setTimeout(() => setCopiedTarget(null), 2000);
    } catch {
      setActionMessage(`Copie manualmente: ${text}`);
    }
  };

  const handleSaveConfig = async (event: React.FormEvent) => {
    event.preventDefault();
    setSavingConfig(true);
    setActionMessage(null);
    try {
      const clampedDuration = Math.min(
        PRIVATE_ROOM_MAX_MINUTES,
        Math.max(PRIVATE_ROOM_MIN_MINUTES, Number(configDuration) || 25),
      );
      const updated = await getLobbyService().updateRoomConfig(
        room.code,
        { difficulty: configDifficulty, durationMinutes: clampedDuration },
        user.id,
      );
      setRoom(updated);
      setConfigDuration(updated.durationMinutes);
      setActionMessage('Configurações da sala atualizadas!');
    } catch (err) {
      setActionMessage(
        err instanceof ApiClientError ? err.message : 'Erro ao atualizar.',
      );
    } finally {
      setSavingConfig(false);
    }
  };

  const handleToggleReady = async () => {
    if (!currentPlayer) return;
    const updated = await getLobbyService().setPlayerReady(
      room.code,
      user.id,
      !currentPlayer.isReady,
    );
    setRoom(updated);
  };

  const handleSimulateGuest = async () => {
    const updated = await getLobbyService().inviteMockGuest(room.code);
    setRoom(updated);
    setActionMessage('Convidado simulado entrou na sala e marcou Pronto!');
  };

  const handleStartBattle = async () => {
    setActionMessage(null);
    try {
      const result = await getLobbyService().startRoomBattle(
        room.code,
        user.id,
      );
      const opponent = result.room.players.find((p) => p.userId !== user.id);
      setPendingBattle({
        matchId: result.matchId,
        mode: 'PRIVATE',
        difficulty: result.room.difficulty,
        durationMinutes: result.room.durationMinutes,
        opponent,
      });
      router.push(`/battle/${result.matchId}`);
    } catch (err) {
      setActionMessage(
        err instanceof ApiClientError
          ? err.message
          : 'Não foi possível iniciar a partida.',
      );
    }
  };

  return (
    <main className="mx-auto max-w-5xl px-4 py-10 sm:px-6 space-y-8">
      <div className="animate-reveal flex flex-wrap items-center justify-between gap-4 border-b border-white/[0.08] pb-7">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <PixelBadge variant="purple">Sala privada amistosa</PixelBadge>
            <PixelBadge
              variant={DIFFICULTY_CONFIG[room.difficulty].badgeVariant}
            >
              {DIFFICULTY_CONFIG[room.difficulty].label} ({room.durationMinutes}
              m)
            </PixelBadge>
          </div>
          <h1 className="mt-3 font-display text-3xl font-semibold tracking-tight text-[#F0F2F5]">
            Sala <span className="font-mono text-[#7CA3FF]">{room.code}</span>
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <PixelButton
            variant="secondary"
            size="sm"
            onClick={() => handleCopy('code')}
          >
            <PixelIcon
              name={copiedTarget === 'code' ? 'check' : 'copy'}
              size={14}
            />
            {copiedTarget === 'code' ? 'Código copiado' : 'Copiar código'}
          </PixelButton>
          <PixelButton
            variant="secondary"
            size="sm"
            onClick={() => handleCopy('link')}
          >
            <PixelIcon
              name={copiedTarget === 'link' ? 'check' : 'copy'}
              size={14}
            />
            {copiedTarget === 'link' ? 'Link copiado' : 'Copiar link'}
          </PixelButton>
          <Link href="/lobby">
            <PixelButton variant="ghost" size="sm">
              Sair da sala
            </PixelButton>
          </Link>
        </div>
      </div>

      {actionMessage && (
        <div
          role="status"
          className="animate-tab-in rounded-xl border border-[#4C7EFF]/30 bg-[#4C7EFF]/10 px-4 py-3 text-xs text-[#DCE6FF]"
        >
          {actionMessage}
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Players slots */}
        <PixelCard className="lg:col-span-7 space-y-5">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-base font-semibold tracking-tight text-[#F0F2F5]">
              Jogadores ({room.players.length}/2)
            </h2>
            <span className="text-xs text-[#666F7D]">
              Sem alteração de ELO
            </span>
          </div>

          <div className="grid gap-3">
            {[0, 1].map((slotIndex) => {
              const player = room.players[slotIndex];
              if (!player) {
                return (
                  <div
                    key={slotIndex}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-dashed border-white/[0.14] bg-[#131416] p-4"
                  >
                    <div>
                      <p className="text-sm font-medium text-[#98A0AD]">
                        Aguardando oponente...
                      </p>
                      <p className="mt-1 text-xs text-[#666F7D]">
                        Compartilhe o código{' '}
                        <span className="font-mono text-[#7CA3FF]">
                          {room.code}
                        </span>{' '}
                        ou simule um convidado no modo mock.
                      </p>
                    </div>
                    <PixelButton
                      variant="secondary"
                      size="sm"
                      onClick={handleSimulateGuest}
                    >
                      Simular Convidado (Mock)
                    </PixelButton>
                  </div>
                );
              }

              const avatar =
                AVATARS.find((a) => a.id === player.avatarId) ?? AVATARS[0]!;
              return (
                <div
                  key={player.userId}
                  className="flex items-center justify-between gap-3 rounded-xl border border-white/[0.08] bg-[#131416] p-4 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <span className="flex h-10 w-10 items-center justify-center rounded-full border border-white/[0.1] bg-[#1A1C20] text-lg">
                      {avatar.glyph}
                    </span>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-medium text-[#F0F2F5]">
                          {player.username}
                        </span>
                        {player.isHost && (
                          <PixelBadge variant="cyan">Host</PixelBadge>
                        )}
                      </div>
                      <p className="font-mono text-xs text-[#666F7D] tabular-nums">
                        {player.elo} ELO
                      </p>
                    </div>
                  </div>

                  <PixelBadge variant={player.isReady ? 'emerald' : 'amber'}>
                    {player.isReady ? 'Pronto' : 'Aguardando'}
                  </PixelBadge>
                </div>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.08] pt-5">
            {currentPlayer && (
              <PixelButton variant="secondary" onClick={handleToggleReady}>
                {currentPlayer.isReady ? 'Cancelar pronto' : 'Marcar pronto'}
              </PixelButton>
            )}

            {isHost ? (
              <PixelButton
                variant="emerald"
                pixelFont
                disabled={!allReady}
                onClick={handleStartBattle}
              >
                <PixelIcon name="play" size={14} />
                Iniciar Partida
              </PixelButton>
            ) : (
              <p className="text-xs text-[#98A0AD]">
                Aguardando o host iniciar a partida...
              </p>
            )}
          </div>
        </PixelCard>

        {/* Room configuration */}
        <PixelCard className="lg:col-span-5 space-y-5">
          <h2 className="font-display text-base font-semibold tracking-tight text-[#F0F2F5]">
            Configurações da sala
          </h2>

          {isHost ? (
            <form onSubmit={handleSaveConfig} className="space-y-4">
              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="edit-room-difficulty"
                  className="text-xs font-medium text-[#98A0AD]"
                >
                  Dificuldade do desafio
                </label>
                <select
                  id="edit-room-difficulty"
                  value={configDifficulty}
                  onChange={(e) =>
                    setConfigDifficulty(e.target.value as Difficulty)
                  }
                  className="w-full rounded-lg border border-white/[0.1] bg-[#131416] px-3 py-2.5 text-sm text-[#F0F2F5] transition-all duration-200 hover:border-white/[0.18] focus:border-[#4C7EFF]/80 focus:outline-none focus:ring-2 focus:ring-[#4C7EFF]/20"
                >
                  {DIFFICULTY_LIST.map((diff) => (
                    <option key={diff} value={diff}>
                      {DIFFICULTY_CONFIG[diff].label}
                    </option>
                  ))}
                </select>
              </div>

              <PixelInput
                label="Duração (minutos)"
                type="number"
                min={PRIVATE_ROOM_MIN_MINUTES}
                max={PRIVATE_ROOM_MAX_MINUTES}
                value={configDuration}
                onChange={(e) => setConfigDuration(Number(e.target.value))}
                helperText={`Entre ${PRIVATE_ROOM_MIN_MINUTES} e ${PRIVATE_ROOM_MAX_MINUTES} minutos.`}
              />

              <PixelButton
                type="submit"
                variant="primary"
                fullWidth
                loading={savingConfig}
              >
                Salvar Configurações
              </PixelButton>
            </form>
          ) : (
            <div className="space-y-3 text-sm text-[#98A0AD]">
              <p>
                Dificuldade:{' '}
                <strong className="text-[#F0F2F5]">
                  {DIFFICULTY_CONFIG[room.difficulty].label}
                </strong>
              </p>
              <p>
                Tempo limite:{' '}
                <strong className="font-mono text-[#F0F2F5] tabular-nums">
                  {room.durationMinutes} minutos
                </strong>
              </p>
              <p className="text-xs text-[#666F7D]">
                Apenas o criador da sala pode alterar estas regras.
              </p>
            </div>
          )}
        </PixelCard>
      </div>
    </main>
  );
}
