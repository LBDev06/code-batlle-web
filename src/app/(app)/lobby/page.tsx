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
      avatarUrl: user.avatarUrl ?? null,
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
    <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6 space-y-10">
      {/* Open Player Header Strip */}
      <section className="animate-reveal flex flex-wrap items-center justify-between gap-6 border-b border-white/[0.08] pb-8">
        <div className="flex items-center gap-4">
          <div className="flex h-12 w-12 items-center justify-center rounded-full border border-white/[0.12] bg-[#1A1C20] text-xl">
            <span aria-hidden="true">{avatar.glyph}</span>
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2.5">
              <h1 className="font-display text-2xl font-semibold tracking-tight text-[#F0F2F5]">
                Olá, {user.username}
              </h1>
              <PixelBadge variant={rankTier.badgeVariant}>
                {rankTier.label}
              </PixelBadge>
            </div>
            <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#98A0AD]">
              <span>
                ELO atual{' '}
                <strong className="font-mono text-[#7CA3FF] tabular-nums">
                  {user.elo}
                </strong>
              </span>
              <span className="font-mono tabular-nums">
                {user.stats.wins}V / {user.stats.losses}D / {user.stats.draws}E
              </span>
              <span className="font-mono tabular-nums">
                {user.stats.winRate}% de vitórias
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Link href="/leaderboard">
            <PixelButton variant="secondary" size="sm">
              <PixelIcon name="trophy" size={14} />
              Ranking global
            </PixelButton>
          </Link>
          <Link href="/profile">
            <PixelButton variant="ghost" size="sm">
              <PixelIcon name="user" size={14} />
              Meu perfil
            </PixelButton>
          </Link>
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Fila Rápida 1v1 (Ranqueada) */}
        <PixelCard
          variant="highlight"
          className="lg:col-span-7 flex flex-col justify-between gap-8 p-6 sm:p-7"
        >
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <PixelBadge variant="cyan">Ranqueada com ELO</PixelBadge>
              <span className="inline-flex items-center gap-1.5 text-xs text-[#48DCA3]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#2ECC8F] animate-soft-breathe" />
                Matchmaking 1v1 ativo
              </span>
            </div>

            <div>
              <h2 className="font-display text-2xl font-semibold tracking-tight text-[#F0F2F5]">
                Fila rápida 1v1
              </h2>
              <p className="mt-1.5 max-w-xl text-sm leading-relaxed text-[#98A0AD]">
                Escolha a dificuldade do desafio. O tempo limite é padronizado
                para manter disputas equilibradas no ranking global.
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
                      'flex flex-col items-start gap-2.5 rounded-xl border p-4 text-left transition-all duration-200 ease-out cursor-pointer active:scale-[0.99]',
                      isSelected
                        ? 'border-[#4C7EFF]/60 bg-[#4C7EFF]/[0.09] shadow-[inset_0_1px_0_rgba(124,163,255,0.2)]'
                        : 'border-white/[0.08] bg-[#131416] hover:border-white/[0.16] hover:bg-[#17191E]',
                    )}
                  >
                    <div className="flex w-full items-center justify-between gap-2">
                      <PixelBadge variant={meta.badgeVariant}>
                        {meta.label}
                      </PixelBadge>
                      <span className="font-mono text-xs font-medium text-[#F0F2F5] tabular-nums">
                        {meta.rankedDurationMinutes}m
                      </span>
                    </div>
                    <p className="text-xs leading-relaxed text-[#98A0AD]">
                      {meta.description}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-white/[0.08] pt-5">
            <div className="text-xs text-[#98A0AD]">
              <p className="font-medium text-[#F0F2F5]">
                Modo selecionado: {DIFFICULTY_CONFIG[selectedDifficulty].label}{' '}
                ({DIFFICULTY_CONFIG[selectedDifficulty].rankedDurationMinutes}{' '}
                minutos)
              </p>
              <p className="mt-0.5 text-[#666F7D]">
                Vitória imediata ao atingir 100% dos casos de teste.
              </p>
            </div>
            <PixelButton
              variant="primary"
              size="lg"
              pixelFont
              onClick={handleJoinRankedQueue}
            >
              <PixelIcon name="swords" size={16} />
              Buscar Partida
            </PixelButton>
          </div>
        </PixelCard>

        {/* Salas Privadas (Amistosa) */}
        <PixelCard className="lg:col-span-5 flex flex-col gap-6 p-6 sm:p-7">
          <div>
            <PixelBadge variant="purple" className="mb-3">
              Amistosa sem ELO
            </PixelBadge>
            <h2 className="font-display text-xl font-semibold tracking-tight text-[#F0F2F5]">
              Salas privadas
            </h2>
            <p className="mt-1 text-sm leading-relaxed text-[#98A0AD]">
              Crie uma sala com tempo customizado ou entre com o código de um
              amigo.
            </p>
          </div>

          {/* Create Private Room */}
          <form
            onSubmit={createForm.handleSubmit(handleCreateRoom)}
            className="space-y-3.5 border-b border-white/[0.08] pb-6"
          >
            <h3 className="text-xs font-medium text-[#F0F2F5]">
              Criar nova sala
            </h3>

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
                  className="w-full rounded-lg border border-white/[0.1] bg-[#131416] px-3 py-2.5 text-sm text-[#F0F2F5] transition-all duration-200 hover:border-white/[0.18] focus:border-[#4C7EFF]/80 focus:outline-none focus:ring-2 focus:ring-[#4C7EFF]/20"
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
            <h3 className="text-xs font-medium text-[#F0F2F5]">
              Entrar em sala existente
            </h3>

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
          matchedOpponent ? 'Oponente encontrado' : 'Buscando adversário...'
        }
        description={
          matchedOpponent
            ? 'Preparando a arena 1v1 sincronizada.'
            : `Fila ranqueada no nível ${DIFFICULTY_CONFIG[selectedDifficulty].label} (${DIFFICULTY_CONFIG[selectedDifficulty].rankedDurationMinutes}m)`
        }
      >
        {matchedOpponent ? (
          <div className="animate-tab-in space-y-5">
            <div className="flex items-center justify-between rounded-xl border border-[#2ECC8F]/35 bg-[#2ECC8F]/10 p-4">
              <div>
                <p className="font-display text-sm font-semibold text-[#48DCA3]">
                  {user.username}
                </p>
                <p className="font-mono text-xs text-[#98A0AD] tabular-nums">
                  {user.elo} ELO
                </p>
              </div>
              <span className="rounded-full border border-white/[0.1] bg-[#131416] px-2.5 py-0.5 font-mono text-xs font-medium text-[#F3C873]">
                vs
              </span>
              <div className="text-right">
                <p className="font-display text-sm font-semibold text-[#7CA3FF]">
                  {matchedOpponent.username}
                </p>
                <p className="font-mono text-xs text-[#98A0AD] tabular-nums">
                  {matchedOpponent.elo} ELO
                </p>
              </div>
            </div>
            <p
              role="status"
              className="text-center text-xs font-medium text-[#48DCA3]"
            >
              Entrando na arena...
            </p>
          </div>
        ) : (
          <div className="space-y-5">
            <div className="flex flex-col items-center justify-center gap-4 rounded-xl border border-white/[0.07] bg-[#131416] py-8">
              <div className="relative flex h-14 w-14 items-center justify-center">
                <span className="animate-radar-ring absolute inset-0 rounded-full border border-[#4C7EFF]/60" />
                <span className="flex h-10 w-10 items-center justify-center rounded-full border border-[#4C7EFF]/40 bg-[#4C7EFF]/15 text-[#7CA3FF]">
                  <PixelIcon name="swords" size={18} />
                </span>
              </div>
              <p className="font-mono text-2xl font-semibold text-[#F0F2F5] tabular-nums">
                {String(Math.floor(queueSeconds / 60)).padStart(2, '0')}:
                {String(queueSeconds % 60).padStart(2, '0')}
              </p>
              <p className="text-xs text-[#98A0AD]">
                Procurando oponente próximo de {user.elo} ELO...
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
