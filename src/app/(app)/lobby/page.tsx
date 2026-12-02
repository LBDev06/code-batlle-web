'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import type { BattlePlayerBrief, Difficulty } from '@/types';
import {
  AVATARS,
  createRoomSchema,
  DIFFICULTY_CONFIG,
  DIFFICULTY_LIST,
  getRankTier,
  joinRoomSchema,
  normalizeRoomCode,
  type CreateRoomFormValues,
  type JoinRoomFormValues,
} from '@/domain';
import {
  ApiClientError,
  createBattleSocketClient,
  getLobbyService,
  type BattleSocketClient,
} from '@/services';
import { useSession } from '@/stores/session-store';
import {
  PixelBadge,
  PixelButton,
  PixelCard,
  PixelIcon,
  PixelInput,
  PixelModal,
  cn,
} from '@/components/ui';

export default function LobbyPage() {
  const router = useRouter();
  const { user, setPendingBattle } = useSession();

  const [selectedDifficulty, setSelectedDifficulty] =
    useState<Difficulty>('MEDIUM');
  const [queueModalOpen, setQueueModalOpen] = useState(false);
  const [queueSeconds, setQueueSeconds] = useState(0);
  const [matchedOpponent, setMatchedOpponent] =
    useState<BattlePlayerBrief | null>(null);
  const [joinError, setJoinError] = useState<string | null>(null);
  const [createError, setCreateError] = useState<string | null>(null);

  const socketRef = useRef<BattleSocketClient | null>(null);

  const createForm = useForm<CreateRoomFormValues>({
    resolver: zodResolver(createRoomSchema),
    defaultValues: {
      difficulty: 'MEDIUM',
      durationMinutes: 25,
    },
  });

  const joinForm = useForm<JoinRoomFormValues>({
    resolver: zodResolver(joinRoomSchema),
    defaultValues: {
      code: '',
    },
  });

  useEffect(() => {
    if (!queueModalOpen || matchedOpponent) return;
    const timer = setInterval(() => {
      setQueueSeconds((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(timer);
  }, [queueModalOpen, matchedOpponent]);

  useEffect(() => {
    return () => {
      socketRef.current?.disconnect();
    };
  }, []);

  if (!user) return null;

  const rankTier = getRankTier(user.elo);
  const avatar = AVATARS.find((a) => a.id === user.avatarId) ?? AVATARS[0]!;

  const handleJoinRankedQueue = () => {
    setQueueSeconds(0);
    setMatchedOpponent(null);
    setQueueModalOpen(true);

    socketRef.current?.disconnect();
    const socket = createBattleSocketClient();
    socketRef.current = socket;
    socket.connect();

    socket.on('queue:matched', (event) => {
      setMatchedOpponent(event.opponent);
      setPendingBattle({
        matchId: event.matchId,
        mode: 'RANKED',
        difficulty: selectedDifficulty,
        durationMinutes:
          DIFFICULTY_CONFIG[selectedDifficulty].rankedDurationMinutes,
        opponent: event.opponent,
      });

      setTimeout(() => {
        socket.disconnect();
        router.push(`/battle/${event.matchId}`);
      }, 650);
    });

    socket.joinQueue(selectedDifficulty, {
      userId: user.id,
      username: user.username,
      avatarId: user.avatarId,
      elo: user.elo,
    });
  };

  const handleCancelQueue = () => {
    socketRef.current?.leaveQueue();
    socketRef.current?.disconnect();
    socketRef.current = null;
    setQueueModalOpen(false);
    setMatchedOpponent(null);
  };

  const handleCreateRoom = async (values: CreateRoomFormValues) => {
    setCreateError(null);
    try {
      const room = await getLobbyService().createRoom(
        {
          difficulty: values.difficulty,
          durationMinutes: values.durationMinutes,
        },
        user,
      );
      router.push(`/room/${room.code}`);
    } catch (err) {
      setCreateError(
        err instanceof ApiClientError
          ? err.message
          : 'Erro ao criar sala privada.',
      );
    }
  };

  const handleJoinRoom = async (values: JoinRoomFormValues) => {
    setJoinError(null);
    try {
      const normalized = normalizeRoomCode(values.code);
      await getLobbyService().joinRoom(normalized, user);
      router.push(`/room/${normalized}`);
    } catch (err) {
      setJoinError(
        err instanceof ApiClientError
          ? err.message
          : 'Não foi possível entrar na sala.',
      );
    }
  };

  return (
    <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 space-y-8">
      {/* Player summary banner */}
      <PixelCard
        variant="elevated"
        className="flex flex-wrap items-center justify-between gap-4"
      >
        <div className="flex items-center gap-4">
          <div className="flex h-12 w-12 items-center justify-center border-2 border-[#38BDF8] bg-[#0B0D14] text-2xl">
            <span aria-hidden="true">{avatar.glyph}</span>
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="font-pixel text-base sm:text-lg text-[#F1F5F9]">
                OLÁ, {user.username.toUpperCase()}
              </h1>
              <PixelBadge variant={rankTier.badgeVariant}>
                {rankTier.label}
              </PixelBadge>
            </div>
            <p className="mt-1 text-xs text-[#94A3B8]">
              ELO atual:{' '}
              <span className="font-pixel text-[#38BDF8]">{user.elo}</span> •{' '}
              {user.stats.wins}V / {user.stats.losses}D / {user.stats.draws}E (
              {user.stats.winRate}% vitórias)
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Link href="/leaderboard">
            <PixelButton variant="secondary" size="sm">
              <PixelIcon name="trophy" size={14} />
              Ranking Global
            </PixelButton>
          </Link>
          <Link href="/profile">
            <PixelButton variant="secondary" size="sm">
              <PixelIcon name="user" size={14} />
              Meu Perfil
            </PixelButton>
          </Link>
        </div>
      </PixelCard>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Fila Rápida 1v1 (Ranqueada) */}
        <PixelCard
          variant="highlight"
          className="lg:col-span-7 flex flex-col justify-between gap-6"
        >
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-2">
              <PixelBadge variant="cyan">RANQUEADA • VALE ELO</PixelBadge>
              <span className="font-mono text-xs text-[#4ADE80]">
                ● Matchmaking 1v1 ativo
              </span>
            </div>

            <div>
              <h2 className="font-pixel text-xl text-[#F1F5F9]">
                FILA RÁPIDA 1V1
              </h2>
              <p className="mt-1.5 text-sm text-[#94A3B8]">
                Escolha a dificuldade da partida. O tempo limite é padronizado
                para garantir disputas justas no ranking global.
              </p>
            </div>

            <div
              role="radiogroup"
              aria-label="Selecionar dificuldade da fila ranqueada"
              className="grid gap-3 sm:grid-cols-3"
            >
              {DIFFICULTY_LIST.map((diff) => {
                const meta = DIFFICULTY_CONFIG[diff];
                const isSelected = selectedDifficulty === diff;
                return (
                  <button
                    key={diff}
                    type="button"
                    role="radio"
                    aria-checked={isSelected}
                    onClick={() => setSelectedDifficulty(diff)}
                    className={cn(
                      'flex flex-col items-start gap-2 border-2 p-4 text-left transition-colors cursor-pointer',
                      isSelected
                        ? 'border-[#38BDF8] bg-[#1A2030] pixel-shadow-sm'
                        : 'border-[#2A3248] bg-[#0B0D14] hover:border-[#3D4966]',
                    )}
                  >
                    <div className="flex w-full items-center justify-between gap-2">
                      <PixelBadge variant={meta.badgeVariant}>
                        {meta.label}
                      </PixelBadge>
                      <span className="font-pixel text-xs text-[#F1F5F9]">
                        {meta.rankedDurationMinutes}m
                      </span>
                    </div>
                    <p className="text-xs text-[#94A3B8]">{meta.description}</p>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#2A3248] pt-4">
            <div className="text-xs text-[#94A3B8]">
              <p className="font-semibold text-[#F1F5F9]">
                Modo selecionado: {DIFFICULTY_CONFIG[selectedDifficulty].label} (
                {DIFFICULTY_CONFIG[selectedDifficulty].rankedDurationMinutes}{' '}
                minutos)
              </p>
              <p>Vitória imediata ao atingir 100% dos casos de teste.</p>
            </div>
            <PixelButton
              variant="primary"
              size="lg"
              pixelFont
              onClick={handleJoinRankedQueue}
            >
              <PixelIcon name="swords" size={18} />
              Buscar Partida
            </PixelButton>
          </div>
        </PixelCard>

        {/* Salas Privadas (Amistosa) */}
        <PixelCard className="lg:col-span-5 flex flex-col gap-6">
          <div>
            <PixelBadge variant="purple" className="mb-2">
              AMISTOSA • SEM ELO
            </PixelBadge>
            <h2 className="font-pixel text-lg text-[#F1F5F9]">
              SALAS PRIVADAS
            </h2>
            <p className="mt-1 text-sm text-[#94A3B8]">
              Crie uma sala com tempo customizado ou entre usando o código de um
              amigo.
            </p>
          </div>

          {/* Create Private Room */}
          <form
            onSubmit={createForm.handleSubmit(handleCreateRoom)}
            className="space-y-3 border-b border-[#2A3248] pb-5"
          >
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[#F1F5F9]">
              Criar nova sala
            </h3>

            {createError && (
              <p role="alert" className="text-xs text-[#F87171]">
                {createError}
              </p>
            )}

            <div className="grid grid-cols-2 gap-3">
              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="room-difficulty"
                  className="text-xs font-semibold uppercase tracking-wider text-[#94A3B8]"
                >
                  Dificuldade
                </label>
                <select
                  id="room-difficulty"
                  className="rounded-none border-2 border-[#2A3248] bg-[#0B0D14] px-3 py-2.5 text-sm text-[#F1F5F9] focus:border-[#38BDF8] focus:outline-none"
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
            onSubmit={joinForm.handleSubmit(handleJoinRoom)}
            className="space-y-3"
          >
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[#F1F5F9]">
              Entrar em sala existente
            </h3>

            {joinError && (
              <p role="alert" className="text-xs text-[#F87171]">
                {joinError}
              </p>
            )}

            <div className="flex items-start gap-2">
              <div className="flex-1">
                <PixelInput
                  label="Código ou Link da Sala"
                  placeholder="Ex: CB-7K9P"
                  helperText="Dica mock: teste a sala aberta CB-7K9P."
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
        </PixelCard>
      </div>

      {/* Modal de Busca de Partida */}
      <PixelModal
        open={queueModalOpen}
        onClose={matchedOpponent ? undefined : handleCancelQueue}
        closeable={!matchedOpponent}
        title={
          matchedOpponent ? 'OPONENTE ENCONTRADO!' : 'BUSCANDO ADVERSÁRIO...'
        }
        description={
          matchedOpponent
            ? 'Preparando a arena 1v1 sincronizada.'
            : `Fila ranqueada • Dificuldade ${DIFFICULTY_CONFIG[selectedDifficulty].label} (${DIFFICULTY_CONFIG[selectedDifficulty].rankedDurationMinutes}m)`
        }
      >
        {matchedOpponent ? (
          <div className="space-y-4">
            <div className="flex items-center justify-between border-2 border-[#22C55E] bg-[#22C55E]/10 p-4">
              <div>
                <p className="font-pixel text-sm text-[#4ADE80]">
                  {user.username}
                </p>
                <p className="text-xs text-[#94A3B8]">{user.elo} ELO</p>
              </div>
              <span className="font-pixel text-base text-[#F59E0B]">VS</span>
              <div className="text-right">
                <p className="font-pixel text-sm text-[#38BDF8]">
                  {matchedOpponent.username}
                </p>
                <p className="text-xs text-[#94A3B8]">
                  {matchedOpponent.elo} ELO
                </p>
              </div>
            </div>
            <p
              role="status"
              className="text-center font-pixel text-xs text-[#4ADE80]"
            >
              ENTRANDO NA ARENA...
            </p>
          </div>
        ) : (
          <div className="space-y-5">
            <div className="flex flex-col items-center justify-center gap-3 border-2 border-[#2A3248] bg-[#0B0D14] py-6">
              <span className="h-10 w-10 animate-spin border-4 border-[#38BDF8] border-t-transparent" />
              <p className="font-pixel text-lg text-[#38BDF8]">
                {String(Math.floor(queueSeconds / 60)).padStart(2, '0')}:
                {String(queueSeconds % 60).padStart(2, '0')}
              </p>
              <p className="text-xs text-[#94A3B8]">
                Procurando oponente de ELO próximo ao seu ({user.elo})...
              </p>
            </div>
            <PixelButton
              variant="danger"
              fullWidth
              onClick={handleCancelQueue}
            >
              Cancelar Busca
            </PixelButton>
          </div>
        )}
      </PixelModal>
    </main>
  );
}
