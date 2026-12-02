'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import type {
  BattleEmoteEvent,
  BattleFinishedEvent,
  BattlePlayerBrief,
  BattleReconnectCountdownEvent,
  BattleRunResultEvent,
  BattleStartedEvent,
  BattleSubmitResultEvent,
  Difficulty,
  EmoteId,
  MatchMode,
  OpponentProgressEvent,
  OpponentStatus,
  Problem,
  SupportedLanguage,
} from '@/types';
import {
  DIFFICULTY_CONFIG,
  EMOTE_COOLDOWN_MS,
  RECONNECT_WINDOW_SECONDS,
} from '@/domain';
import {
  createBattleSocketClient,
  type BattleSocketClient,
} from '@/services';

export interface ActiveFloatingEmote extends BattleEmoteEvent {
  id: string;
  senderName: string;
  isOwn: boolean;
}

export interface UseBattleSessionParams {
  matchId: string;
  currentUser: BattlePlayerBrief;
  mode: MatchMode;
  difficulty: Difficulty;
  durationMinutes?: number;
  opponent?: BattlePlayerBrief;
  socketFactory?: () => BattleSocketClient;
  onFinished?: (event: BattleFinishedEvent) => void;
}

export function useBattleSession({
  matchId,
  currentUser,
  mode,
  difficulty,
  durationMinutes,
  opponent,
  socketFactory = createBattleSocketClient,
  onFinished,
}: UseBattleSessionParams) {
  const [battleInfo, setBattleInfo] = useState<BattleStartedEvent | null>(null);
  const [language, setLanguage] = useState<SupportedLanguage>('javascript');
  const [codeByLanguage, setCodeByLanguage] = useState<
    Record<SupportedLanguage, string>
  >({
    javascript: '',
    typescript: '',
    python: '',
  });
  const [userProgress, setUserProgress] = useState({
    passedTests: 0,
    totalTests: 0,
    submissionsCount: 0,
  });
  const [opponentProgress, setOpponentProgress] =
    useState<OpponentProgressEvent>({
      passedTests: 0,
      totalTests: 0,
      submissionsCount: 0,
    });
  const [opponentStatus, setOpponentStatus] = useState<OpponentStatus>('IDLE');
  const [runResult, setRunResult] = useState<BattleRunResultEvent | null>(null);
  const [submitResult, setSubmitResult] =
    useState<BattleSubmitResultEvent | null>(null);
  const [isExecuting, setIsExecuting] = useState(false);
  const [floatingEmotes, setFloatingEmotes] = useState<ActiveFloatingEmote[]>(
    [],
  );
  const [emoteCooldownUntil, setEmoteCooldownUntil] = useState<number>(0);
  const [reconnectState, setReconnectState] =
    useState<BattleReconnectCountdownEvent | null>(null);
  const [finishedEvent, setFinishedEvent] =
    useState<BattleFinishedEvent | null>(null);

  const socketRef = useRef<BattleSocketClient | null>(null);
  const typingTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const onFinishedRef = useRef(onFinished);
  const opponentRef = useRef<BattlePlayerBrief | null>(opponent ?? null);

  useEffect(() => {
    onFinishedRef.current = onFinished;
  }, [onFinished]);

  useEffect(() => {
    const socket = socketFactory();
    socketRef.current = socket;
    socket.connect();

    const unsubs = [
      socket.on('battle:started', (event) => {
        setBattleInfo(event);
        const opp =
          event.players.find((p) => p.userId !== currentUser.userId) ??
          event.players[1];
        opponentRef.current = opp;
        setCodeByLanguage({ ...event.problem.starterCode });
        setUserProgress({
          passedTests: 0,
          totalTests: event.problem.testCases.length,
          submissionsCount: 0,
        });
        setOpponentProgress({
          passedTests: 0,
          totalTests: event.problem.testCases.length,
          submissionsCount: 0,
        });
      }),
      socket.on('opponent:status', (event) => {
        setOpponentStatus(event.status);
      }),
      socket.on('opponent:progress', (event) => {
        setOpponentProgress(event);
      }),
      socket.on('battle:run_result', (event) => {
        setRunResult(event);
        setIsExecuting(false);
      }),
      socket.on('battle:submit_result', (event) => {
        setSubmitResult(event);
        setIsExecuting(false);
        setUserProgress((prev) => ({
          passedTests: Math.max(prev.passedTests, event.passedTests),
          totalTests: event.totalTests,
          submissionsCount: prev.submissionsCount + 1,
        }));
      }),
      socket.on('battle:emote', (event) => {
        const isOwn = event.senderId === currentUser.userId;
        const senderName = isOwn
          ? currentUser.username
          : (opponentRef.current?.username ?? 'Oponente');
        const id = `${event.senderId}_${Date.now()}_${Math.random()}`;
        setFloatingEmotes((prev) => [
          ...prev.slice(-4),
          { ...event, id, senderName, isOwn },
        ]);
        setTimeout(() => {
          setFloatingEmotes((prev) => prev.filter((item) => item.id !== id));
        }, 2500);
      }),
      socket.on('battle:reconnect_countdown', (event) => {
        if (event.cancelled || event.remainingSeconds <= 0) {
          setReconnectState(null);
        } else {
          setReconnectState(event);
        }
      }),
      socket.on('battle:finished', (event) => {
        setFinishedEvent(event);
        setReconnectState(null);
        onFinishedRef.current?.(event);
      }),
    ];

    const stableUser: BattlePlayerBrief = {
      userId: currentUser.userId,
      username: currentUser.username,
      avatarId: currentUser.avatarId,
      avatarUrl: currentUser.avatarUrl ?? null,
      elo: currentUser.elo,
    };

    socket.startBattle({
      matchId,
      mode,
      difficulty,
      durationMinutes:
        durationMinutes ?? DIFFICULTY_CONFIG[difficulty].rankedDurationMinutes,
      currentUser: stableUser,
      opponent,
    });

    return () => {
      if (typingTimerRef.current) clearTimeout(typingTimerRef.current);
      for (const unsub of unsubs) unsub();
      socket.disconnect();
      socketRef.current = null;
    };
  }, [
    matchId,
    mode,
    difficulty,
    durationMinutes,
    currentUser.userId,
    currentUser.username,
    currentUser.avatarId,
    currentUser.avatarUrl,
    currentUser.elo,
    opponent,
    socketFactory,
  ]);

  const currentCode = codeByLanguage[language] ?? '';

  const handleCodeChange = useCallback(
    (nextCode: string) => {
      setCodeByLanguage((prev) => ({
        ...prev,
        [language]: nextCode,
      }));

      socketRef.current?.sendTyping(matchId, true);
      if (typingTimerRef.current) clearTimeout(typingTimerRef.current);
      typingTimerRef.current = setTimeout(() => {
        socketRef.current?.sendTyping(matchId, false);
      }, 1200);
    },
    [language, matchId],
  );

  const handleResetCode = useCallback(() => {
    const problem: Problem | undefined = battleInfo?.problem;
    if (!problem) return;
    setCodeByLanguage((prev) => ({
      ...prev,
      [language]: problem.starterCode[language],
    }));
  }, [battleInfo?.problem, language]);

  const handleRunCode = useCallback(() => {
    if (!socketRef.current || finishedEvent) return;
    setIsExecuting(true);
    socketRef.current.runCode(matchId, language, currentCode);
  }, [matchId, language, currentCode, finishedEvent]);

  const handleSubmitCode = useCallback(() => {
    if (!socketRef.current || finishedEvent) return;
    setIsExecuting(true);
    socketRef.current.submitCode(matchId, language, currentCode);
  }, [matchId, language, currentCode, finishedEvent]);

  const handleSendEmote = useCallback(
    (emoteId: EmoteId) => {
      const now = Date.now();
      if (now < emoteCooldownUntil || finishedEvent) return;
      setEmoteCooldownUntil(now + EMOTE_COOLDOWN_MS);
      socketRef.current?.sendEmote(matchId, emoteId);
    },
    [emoteCooldownUntil, finishedEvent, matchId],
  );

  const handleForfeit = useCallback(() => {
    socketRef.current?.forfeit(matchId);
  }, [matchId]);

  const handleTimeout = useCallback(() => {
    socketRef.current?.triggerTimeout(matchId);
  }, [matchId]);

  const handleSimulateDisconnect = useCallback(
    (target: 'opponent' | 'self' = 'opponent') => {
      const disconnectedId =
        target === 'self'
          ? currentUser.userId
          : (opponentRef.current?.userId ?? 'opponent');
      socketRef.current?.simulateDisconnect(
        disconnectedId,
        RECONNECT_WINDOW_SECONDS,
      );
    },
    [currentUser.userId],
  );

  const handleCancelDisconnect = useCallback(() => {
    socketRef.current?.cancelSimulatedDisconnect();
  }, []);

  const opponentPlayer =
    battleInfo?.players.find((p) => p.userId !== currentUser.userId) ??
    opponent ??
    null;

  return {
    battleInfo,
    opponentPlayer,
    language,
    setLanguage,
    code: currentCode,
    handleCodeChange,
    handleResetCode,
    userProgress,
    opponentProgress,
    opponentStatus,
    runResult,
    submitResult,
    isExecuting,
    floatingEmotes,
    emoteCooldownUntil,
    reconnectState,
    finishedEvent,
    handleRunCode,
    handleSubmitCode,
    handleSendEmote,
    handleForfeit,
    handleTimeout,
    handleSimulateDisconnect,
    handleCancelDisconnect,
  };
}
