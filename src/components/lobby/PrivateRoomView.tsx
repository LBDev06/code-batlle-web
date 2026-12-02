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
      <main className="mx-auto max-w-4xl px-4 py-12 text-center text-sm text-[#94A3B8]">
        Carregando sala privada...
      </main>
    );
  }

  if (error || !room) {
    return (
      <main className="mx-auto max-w-xl px-4 py-12">
        <PixelCard variant="danger" className="space-y-4 text-center">
          <PixelIcon name="alert" size={28} className="text-[#F87171]" />
          <h1 className="font-pixel text-lg text-[#F1F5F9]">
            SALA NÃO ENCONTRADA
          </h1>
          <p className="text-sm text-[#94A3B8]">
            {error ?? 'Verifique o código informado e tente novamente.'}
          </p>
          <Link href="/lobby">
            <PixelButton variant="primary">Voltar ao Lobby</PixelButton>
          </Link>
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
    <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <PixelBadge variant="purple">SALA PRIVADA • AMISTOSA</PixelBadge>
            <PixelBadge variant={DIFFICULTY_CONFIG[room.difficulty].badgeVariant}>
              {DIFFICULTY_CONFIG[room.difficulty].label} • {room.durationMinutes}m
            </PixelBadge>
          </div>
          <h1 className="mt-2 font-pixel text-2xl text-[#F1F5F9]">
            SALA <span className="text-[#38BDF8]">{room.code}</span>
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <PixelButton
            variant="secondary"
            size="sm"
            onClick={() => handleCopy('code')}
          >
            <PixelIcon name={copiedTarget === 'code' ? 'check' : 'copy'} size={14} />
            {copiedTarget === 'code' ? 'Código Copiado!' : 'Copiar Código'}
          </PixelButton>
          <PixelButton
            variant="secondary"
            size="sm"
            onClick={() => handleCopy('link')}
          >
            <PixelIcon name={copiedTarget === 'link' ? 'check' : 'copy'} size={14} />
            {copiedTarget === 'link' ? 'Link Copiado!' : 'Copiar Link'}
          </PixelButton>
          <Link href="/lobby">
            <PixelButton variant="ghost" size="sm">
              Sair da Sala
            </PixelButton>
          </Link>
        </div>
      </div>

      {actionMessage && (
        <div
          role="status"
          className="border-2 border-[#38BDF8] bg-[#38BDF8]/10 px-4 py-3 text-xs text-[#F1F5F9]"
        >
          {actionMessage}
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Players slots */}
        <PixelCard className="lg:col-span-7 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-pixel text-sm text-[#F1F5F9]">
              JOGADORES ({room.players.length}/2)
            </h2>
            <span className="text-xs text-[#94A3B8]">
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
                    className="flex flex-wrap items-center justify-between gap-3 border-2 border-dashed border-[#2A3248] bg-[#0B0D14] p-4"
                  >
                    <div>
                      <p className="font-pixel text-xs text-[#94A3B8]">
                        AGUARDANDO OPONENTE...
                      </p>
                      <p className="mt-1 text-xs text-[#64748B]">
                        Compartilhe o código{' '}
                        <span className="font-mono text-[#38BDF8]">
                          {room.code}
                        </span>{' '}
                        ou simule um amigo no modo mock.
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
                  className="flex items-center justify-between gap-3 border-2 border-[#2A3248] bg-[#0B0D14] p-4"
                >
                  <div className="flex items-center gap-3">
                    <span className="flex h-10 w-10 items-center justify-center border border-[#3D4966] bg-[#131722] text-lg">
                      {avatar.glyph}
                    </span>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-[#F1F5F9]">
                          {player.username}
                        </span>
                        {player.isHost && (
                          <PixelBadge variant="cyan">HOST</PixelBadge>
                        )}
                      </div>
                      <p className="text-xs text-[#94A3B8]">
                        {player.elo} ELO
                      </p>
                    </div>
                  </div>

                  <PixelBadge variant={player.isReady ? 'emerald' : 'amber'}>
                    {player.isReady ? 'PRONTO' : 'AGUARDANDO'}
                  </PixelBadge>
                </div>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#2A3248] pt-4">
            {currentPlayer && (
              <PixelButton variant="secondary" onClick={handleToggleReady}>
                {currentPlayer.isReady ? 'Cancelar Pronto' : 'Marcar Pronto'}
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
              <p className="text-xs text-[#94A3B8]">
                Aguardando o host iniciar a partida...
              </p>
            )}
          </div>
        </PixelCard>

        {/* Room configuration */}
        <PixelCard className="lg:col-span-5 space-y-4">
          <h2 className="font-pixel text-sm text-[#F1F5F9]">
            CONFIGURAÇÕES DA SALA
          </h2>

          {isHost ? (
            <form onSubmit={handleSaveConfig} className="space-y-4">
              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="edit-room-difficulty"
                  className="text-xs font-semibold uppercase tracking-wider text-[#94A3B8]"
                >
                  Dificuldade do Desafio
                </label>
                <select
                  id="edit-room-difficulty"
                  value={configDifficulty}
                  onChange={(e) =>
                    setConfigDifficulty(e.target.value as Difficulty)
                  }
                  className="rounded-none border-2 border-[#2A3248] bg-[#0B0D14] px-3 py-2.5 text-sm text-[#F1F5F9] focus:border-[#38BDF8] focus:outline-none"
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
            <div className="space-y-3 text-sm text-[#94A3B8]">
              <p>
                Dificuldade:{' '}
                <strong className="text-[#F1F5F9]">
                  {DIFFICULTY_CONFIG[room.difficulty].label}
                </strong>
              </p>
              <p>
                Tempo limite:{' '}
                <strong className="text-[#F1F5F9]">
                  {room.durationMinutes} minutos
                </strong>
              </p>
              <p className="text-xs text-[#64748B]">
                Apenas o criador da sala pode alterar estas regras.
              </p>
            </div>
          )}
        </PixelCard>
      </div>
    </main>
  );
}
