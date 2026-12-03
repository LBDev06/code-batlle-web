'use client';

import React, { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import type {
  BattlePlayerBrief,
  Difficulty,
  LeaderboardEntry,
  MatchHistoryItem,
} from '@/types';
import {
  createRoomSchema,
  DIFFICULTY_CONFIG,
  joinRoomSchema,
  normalizeRoomCode,
  type CreateRoomFormValues,
  type JoinRoomFormValues,
} from '@/domain';
import {
  ApiClientError,
  createBattleSocketClient,
  getLobbyService,
  getProfileService,
  type BattleSocketClient,
} from '@/services';
import { useSession } from '@/stores/session-store';
import { RankedDuelDeck } from '@/components/lobby/RankedDuelDeck';
import { CompetitorPulseRail } from '@/components/lobby/CompetitorPulseRail';
import { ArenaActivityPanel } from '@/components/lobby/ArenaActivityPanel';
import { PrivateRoomDock } from '@/components/lobby/PrivateRoomDock';
import { QueueMatchModal } from '@/components/lobby/QueueMatchModal';

function selectNearbyRivals(
  items: LeaderboardEntry[],
  userId: string,
): LeaderboardEntry[] {
  if (items.length === 0) return [];
  const index = items.findIndex((entry) => entry.userId === userId);
  if (index === -1) {
    return items.slice(0, 5);
  }
  const windowSize = 5;
  const maxStart = Math.max(0, items.length - windowSize);
  const start = Math.max(0, Math.min(index - 2, maxStart));
  return items.slice(start, start + windowSize);
}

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

  const [recentMatches, setRecentMatches] = useState<MatchHistoryItem[]>([]);
  const [nearbyRivals, setNearbyRivals] = useState<LeaderboardEntry[]>([]);
  const [leaderboardRank, setLeaderboardRank] = useState<number | null>(null);
  const [activityLoading, setActivityLoading] = useState(true);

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
    if (!user) return;
    let active = true;

    async function loadArenaContext(userId: string) {
      setActivityLoading(true);
      try {
        const profileService = getProfileService();
        const [historyRes, leaderboardRes] = await Promise.all([
          profileService.getMatchHistory(userId, 1, 4),
          profileService.getLeaderboard(1, 50, userId),
        ]);

        if (!active) return;

        setRecentMatches(historyRes.items);
        setNearbyRivals(selectNearbyRivals(leaderboardRes.items, userId));
        setLeaderboardRank(leaderboardRes.currentUserEntry?.rank ?? null);
      } catch {
        if (!active) return;
        setRecentMatches([]);
        setNearbyRivals([]);
        setLeaderboardRank(null);
      } finally {
        if (active) {
          setActivityLoading(false);
        }
      }
    }

    void loadArenaContext(user.id);
    return () => {
      active = false;
    };
  }, [user]);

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
    <div className="studio-ambient-bg min-h-[calc(100vh-4rem)]">
      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:py-10 space-y-8">
        {/* Top Asymmetric Staging Band */}
        <div className="grid items-stretch gap-6 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <RankedDuelDeck
              selectedDifficulty={selectedDifficulty}
              onSelectDifficulty={setSelectedDifficulty}
              onJoinQueue={handleJoinRankedQueue}
              userElo={user.elo}
            />
          </div>

          <div className="lg:col-span-5">
            <CompetitorPulseRail
              user={user}
              leaderboardRank={leaderboardRank}
              recentMatches={recentMatches}
            />
          </div>
        </div>

        {/* Lower Split: Open Season Activity + Private Duel Dock */}
        <div className="grid items-start gap-8 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <ArenaActivityPanel
              recentMatches={recentMatches}
              nearbyRivals={nearbyRivals}
              currentUserId={user.id}
              currentUserElo={user.elo}
              loading={activityLoading}
            />
          </div>

          <div className="lg:col-span-5">
            <PrivateRoomDock
              createForm={createForm}
              joinForm={joinForm}
              createError={createError}
              joinError={joinError}
              onCreateRoom={handleCreateRoom}
              onJoinRoom={handleJoinRoom}
            />
          </div>
        </div>

        <QueueMatchModal
          open={queueModalOpen}
          user={user}
          selectedDifficulty={selectedDifficulty}
          queueSeconds={queueSeconds}
          matchedOpponent={matchedOpponent}
          onCancel={handleCancelQueue}
        />
      </main>
    </div>
  );
}
