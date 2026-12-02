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
  MatchDetail,
  MatchFinishReason,
  MatchMode,
  MatchOutcome,
  OpponentProgressEvent,
  OpponentStatusEvent,
  Problem,
  QueueMatchedEvent,
  SupportedLanguage,
} from '@/types';
import {
  calculateEloDelta,
  DIFFICULTY_CONFIG,
  evaluateBattleOutcome,
  RECONNECT_WINDOW_SECONDS,
} from '@/domain';
import {
  evaluateSolutionMock,
  getProblemByDifficulty,
} from '@/mocks/problems.mock';
import {
  OpponentBotSimulator,
  pickMockOpponent,
} from '@/mocks/opponent-bot.mock';
import { getApiMode, getWsUrl } from './api-client';
import { getProfileService } from './profile.service';

export interface BattleEventMap {
  'queue:matched': QueueMatchedEvent;
  'battle:started': BattleStartedEvent;
  'opponent:status': OpponentStatusEvent;
  'opponent:progress': OpponentProgressEvent;
  'battle:run_result': BattleRunResultEvent;
  'battle:submit_result': BattleSubmitResultEvent;
  'battle:emote': BattleEmoteEvent;
  'battle:reconnect_countdown': BattleReconnectCountdownEvent;
  'battle:finished': BattleFinishedEvent;
}

export type BattleEventName = keyof BattleEventMap;
export type BattleEventHandler<K extends BattleEventName> = (
  payload: BattleEventMap[K],
) => void;

export interface StartBattleConfig {
  matchId: string;
  mode: MatchMode;
  difficulty: Difficulty;
  durationMinutes: number;
  currentUser: BattlePlayerBrief;
  opponent?: BattlePlayerBrief;
  problemSeed?: number;
}

export interface BattleSocketClient {
  connect(token?: string): void;
  disconnect(): void;
  on<K extends BattleEventName>(
    event: K,
    handler: BattleEventHandler<K>,
  ): () => void;
  joinQueue(difficulty: Difficulty, currentUser: BattlePlayerBrief): void;
  leaveQueue(): void;
  startBattle(config: StartBattleConfig): void;
  sendTyping(matchId: string, isTyping: boolean): void;
  runCode(
    matchId: string,
    language: SupportedLanguage,
    code: string,
  ): void;
  submitCode(
    matchId: string,
    language: SupportedLanguage,
    code: string,
  ): void;
  sendEmote(matchId: string, emoteId: EmoteId): void;
  forfeit(matchId: string): void;
  triggerTimeout(matchId: string): void;
  simulateDisconnect(
    disconnectedUserId: string,
    initialSeconds?: number,
  ): void;
  cancelSimulatedDisconnect(): void;
}

interface ActiveMockBattleState {
  matchId: string;
  mode: MatchMode;
  difficulty: Difficulty;
  problem: Problem;
  startedAtMs: number;
  durationLimitSeconds: number;
  currentUser: BattlePlayerBrief;
  opponent: BattlePlayerBrief;
  userPassed: number;
  userSubmissions: number;
  userBestElapsedSeconds: number | null;
  userLanguage: SupportedLanguage;
  userCode: string;
  opponentPassed: number;
  opponentSubmissions: number;
  opponentBestElapsedSeconds: number | null;
  finished: boolean;
}

export class MockBattleSocketClient implements BattleSocketClient {
  private listeners: {
    [K in BattleEventName]?: Set<BattleEventHandler<K>>;
  } = {};
  private queueTimer: ReturnType<typeof setTimeout> | null = null;
  private reconnectTimer: ReturnType<typeof setInterval> | null = null;
  private disconnectedUserId: string | null = null;
  private bot: OpponentBotSimulator | null = null;
  private battle: ActiveMockBattleState | null = null;
  private readonly botTickMs: number;
  private readonly queueDelayMs: number;

  constructor(options?: { botTickMs?: number; queueDelayMs?: number }) {
    this.botTickMs = options?.botTickMs ?? 4500;
    this.queueDelayMs = options?.queueDelayMs ?? 1200;
  }

  connect(): void {
    // Conexão imediata no modo mock
  }

  disconnect(): void {
    this.leaveQueue();
    this.stopReconnectTimer();
    this.bot?.stop();
    this.bot = null;
    this.battle = null;
  }

  on<K extends BattleEventName>(
    event: K,
    handler: BattleEventHandler<K>,
  ): () => void {
    let set = this.listeners[event] as Set<BattleEventHandler<K>> | undefined;
    if (!set) {
      set = new Set();
      this.listeners[event] = set as never;
    }
    set.add(handler);
    return () => {
      set?.delete(handler);
    };
  }

  private emit<K extends BattleEventName>(
    event: K,
    payload: BattleEventMap[K],
  ): void {
    const set = this.listeners[event] as Set<BattleEventHandler<K>> | undefined;
    if (!set) return;
    for (const handler of set) {
      handler(payload);
    }
  }

  joinQueue(difficulty: Difficulty, currentUser: BattlePlayerBrief): void {
    this.leaveQueue();
    const seed = Date.now() % 4;
    const opponent = pickMockOpponent(seed);
    const matchId = `ranked_${difficulty.toLowerCase()}_${Date.now()}`;

    this.queueTimer = setTimeout(() => {
      this.emit('queue:matched', { matchId, opponent });
      this.startBattle({
        matchId,
        mode: 'RANKED',
        difficulty,
        durationMinutes: DIFFICULTY_CONFIG[difficulty].rankedDurationMinutes,
        currentUser,
        opponent,
        problemSeed: seed,
      });
    }, this.queueDelayMs);
  }

  leaveQueue(): void {
    if (this.queueTimer) {
      clearTimeout(this.queueTimer);
      this.queueTimer = null;
    }
  }

  startBattle(config: StartBattleConfig): void {
    this.bot?.stop();
    this.stopReconnectTimer();

    const problem = getProblemByDifficulty(
      config.difficulty,
      config.problemSeed ?? config.matchId.length,
    );
    const opponent = config.opponent ?? pickMockOpponent(config.matchId.length);
    const startedAtMs = Date.now();
    const durationLimitSeconds = config.durationMinutes * 60;
    const endsAt = new Date(
      startedAtMs + durationLimitSeconds * 1000,
    ).toISOString();

    this.battle = {
      matchId: config.matchId,
      mode: config.mode,
      difficulty: config.difficulty,
      problem,
      startedAtMs,
      durationLimitSeconds,
      currentUser: config.currentUser,
      opponent,
      userPassed: 0,
      userSubmissions: 0,
      userBestElapsedSeconds: null,
      userLanguage: 'javascript',
      userCode: problem.starterCode.javascript,
      opponentPassed: 0,
      opponentSubmissions: 0,
      opponentBestElapsedSeconds: null,
      finished: false,
    };

    this.emit('battle:started', {
      matchId: config.matchId,
      mode: config.mode,
      difficulty: config.difficulty,
      problem,
      startedAt: new Date(startedAtMs).toISOString(),
      endsAt,
      durationLimitSeconds,
      players: [config.currentUser, opponent],
    });

    this.bot = new OpponentBotSimulator(
      problem.testCases.length,
      {
        onStatusChange: (status) => {
          this.emit('opponent:status', { status });
        },
        onProgress: (passedTests, totalTests, submissionsCount) => {
          if (!this.battle || this.battle.finished) return;
          if (passedTests > this.battle.opponentPassed) {
            this.battle.opponentBestElapsedSeconds = Math.max(
              1,
              Math.floor((Date.now() - this.battle.startedAtMs) / 1000),
            );
          }
          this.battle.opponentPassed = passedTests;
          this.battle.opponentSubmissions = submissionsCount;
          this.emit('opponent:progress', {
            passedTests,
            totalTests,
            submissionsCount,
          });
        },
        onEmote: (emoteId) => {
          if (!this.battle || this.battle.finished) return;
          this.emit('battle:emote', {
            senderId: this.battle.opponent.userId,
            emoteId,
            sentAt: new Date().toISOString(),
          });
        },
        onSolved: () => {
          if (!this.battle || this.battle.finished) return;
          this.finishBattle('SOLVED', this.battle.opponent.userId);
        },
      },
      this.botTickMs,
    );

    this.bot.start();
  }

  sendTyping(_matchId: string, _isTyping: boolean): void {
    // Em modo mock, não precisa retransmitir ao oponente local
  }

  runCode(
    _matchId: string,
    language: SupportedLanguage,
    code: string,
  ): void {
    if (!this.battle || this.battle.finished) return;

    this.battle.userLanguage = language;
    this.battle.userCode = code;

    const evaluation = evaluateSolutionMock(
      this.battle.problem,
      language,
      code,
      true,
    );

    const status = evaluation.stderr
      ? 'ERROR'
      : evaluation.passedCount === evaluation.totalCount
        ? 'PASSED'
        : 'FAILED';

    this.emit('battle:run_result', {
      status,
      results: evaluation.results,
      runtimeMs: evaluation.runtimeMs,
      stderr: evaluation.stderr,
    });
  }

  submitCode(
    _matchId: string,
    language: SupportedLanguage,
    code: string,
  ): void {
    if (!this.battle || this.battle.finished) return;

    this.battle.userLanguage = language;
    this.battle.userCode = code;
    this.battle.userSubmissions += 1;

    const evaluation = evaluateSolutionMock(
      this.battle.problem,
      language,
      code,
      false,
    );

    if (evaluation.passedCount > this.battle.userPassed) {
      this.battle.userPassed = evaluation.passedCount;
      this.battle.userBestElapsedSeconds = Math.max(
        1,
        Math.floor((Date.now() - this.battle.startedAtMs) / 1000),
      );
    }

    const failedCasePreview = evaluation.results.find((r) => !r.passed);
    const status = evaluation.stderr
      ? 'RUNTIME_ERROR'
      : evaluation.passedCount === evaluation.totalCount
        ? 'ACCEPTED'
        : 'WRONG_ANSWER';

    this.emit('battle:submit_result', {
      status,
      passedTests: evaluation.passedCount,
      totalTests: evaluation.totalCount,
      failedCasePreview,
      runtimeMs: evaluation.runtimeMs,
      stderr: evaluation.stderr,
    });

    if (evaluation.passedCount === evaluation.totalCount) {
      this.finishBattle('SOLVED', this.battle.currentUser.userId);
    }
  }

  sendEmote(_matchId: string, emoteId: EmoteId): void {
    if (!this.battle || this.battle.finished) return;
    this.emit('battle:emote', {
      senderId: this.battle.currentUser.userId,
      emoteId,
      sentAt: new Date().toISOString(),
    });
  }

  forfeit(_matchId: string): void {
    if (!this.battle || this.battle.finished) return;
    this.finishBattle('FORFEIT', this.battle.opponent.userId);
  }

  triggerTimeout(_matchId: string): void {
    if (!this.battle || this.battle.finished) return;

    const totalTests = this.battle.problem.testCases.length;
    const evaluation = evaluateBattleOutcome(
      {
        userId: this.battle.currentUser.userId,
        passedTests: this.battle.userPassed,
        totalTests,
        submissionsCount: this.battle.userSubmissions,
        bestSubmissionElapsedSeconds: this.battle.userBestElapsedSeconds,
      },
      {
        userId: this.battle.opponent.userId,
        passedTests: this.battle.opponentPassed,
        totalTests,
        submissionsCount: this.battle.opponentSubmissions,
        bestSubmissionElapsedSeconds: this.battle.opponentBestElapsedSeconds,
      },
      'TIMEOUT',
    );

    this.finishBattle('TIMEOUT', evaluation.winnerId);
  }

  simulateDisconnect(
    disconnectedUserId: string,
    initialSeconds = RECONNECT_WINDOW_SECONDS,
  ): void {
    if (!this.battle || this.battle.finished) return;
    this.stopReconnectTimer();

    this.disconnectedUserId = disconnectedUserId;
    if (disconnectedUserId === this.battle.opponent.userId) {
      this.bot?.setDisconnected(true);
    }

    let remaining = initialSeconds;
    this.emit('battle:reconnect_countdown', {
      disconnectedUserId,
      remainingSeconds: remaining,
    });

    this.reconnectTimer = setInterval(() => {
      remaining -= 1;
      if (remaining <= 0) {
        this.stopReconnectTimer();
        if (!this.battle || this.battle.finished) return;
        const winnerId =
          disconnectedUserId === this.battle.currentUser.userId
            ? this.battle.opponent.userId
            : this.battle.currentUser.userId;
        this.finishBattle('WALKOVER', winnerId);
        return;
      }

      this.emit('battle:reconnect_countdown', {
        disconnectedUserId,
        remainingSeconds: remaining,
      });
    }, 1000);
  }

  cancelSimulatedDisconnect(): void {
    if (!this.disconnectedUserId) return;
    const recoveredUserId = this.disconnectedUserId;
    this.stopReconnectTimer();

    if (this.battle && recoveredUserId === this.battle.opponent.userId) {
      this.bot?.setDisconnected(false);
    }

    this.emit('battle:reconnect_countdown', {
      disconnectedUserId: recoveredUserId,
      remainingSeconds: 0,
      cancelled: true,
    });
  }

  private stopReconnectTimer(): void {
    if (this.reconnectTimer) {
      clearInterval(this.reconnectTimer);
      this.reconnectTimer = null;
    }
    this.disconnectedUserId = null;
  }

  private finishBattle(
    reason: MatchFinishReason,
    winnerId: string | null,
  ): void {
    if (!this.battle || this.battle.finished) return;
    this.battle.finished = true;
    this.bot?.stop();
    this.stopReconnectTimer();

    const outcome: MatchOutcome =
      winnerId === null
        ? 'DRAW'
        : winnerId === this.battle.currentUser.userId
          ? 'WIN'
          : 'LOSS';

    const eloDelta = calculateEloDelta(
      this.battle.currentUser.elo,
      this.battle.opponent.elo,
      outcome,
      this.battle.mode,
    );

    const totalTests = this.battle.problem.testCases.length;
    const matchDetail: MatchDetail = {
      id: this.battle.matchId,
      mode: this.battle.mode,
      difficulty: this.battle.difficulty,
      reason,
      winnerId,
      startedAt: new Date(this.battle.startedAtMs).toISOString(),
      finishedAt: new Date().toISOString(),
      durationLimitSeconds: this.battle.durationLimitSeconds,
      problem: this.battle.problem,
      players: [
        {
          userId: this.battle.currentUser.userId,
          username: this.battle.currentUser.username,
          avatarId: this.battle.currentUser.avatarId,
          avatarUrl: this.battle.currentUser.avatarUrl ?? null,
          eloBefore: this.battle.currentUser.elo,
          eloDelta,
          passedTests: this.battle.userPassed,
          totalTests,
          submissionsCount: this.battle.userSubmissions,
          bestSubmissionElapsedSeconds: this.battle.userBestElapsedSeconds,
          finalLanguage: this.battle.userLanguage,
          finalCode: this.battle.userCode,
        },
        {
          userId: this.battle.opponent.userId,
          username: this.battle.opponent.username,
          avatarId: this.battle.opponent.avatarId,
          avatarUrl: this.battle.opponent.avatarUrl ?? null,
          eloBefore: this.battle.opponent.elo,
          eloDelta: -eloDelta,
          passedTests: this.battle.opponentPassed,
          totalTests,
          submissionsCount: this.battle.opponentSubmissions,
          bestSubmissionElapsedSeconds: this.battle.opponentBestElapsedSeconds,
          finalLanguage: 'python',
          finalCode: this.battle.problem.referenceSolutions.python,
        },
      ],
    };

    void getProfileService().recordCompletedMatch(matchDetail);

    this.emit('battle:finished', {
      matchId: this.battle.matchId,
      reason,
      winnerId,
      eloDelta,
      matchSummaryUrl: `/match/${this.battle.matchId}`,
    });
  }
}

/**
 * Cliente WebSocket real pronto para conectar ao backend quando NEXT_PUBLIC_API_MODE=live.
 */
export class LiveBattleSocketClient implements BattleSocketClient {
  private ws: WebSocket | null = null;
  private listeners: {
    [K in BattleEventName]?: Set<BattleEventHandler<K>>;
  } = {};

  connect(token?: string): void {
    const url = token
      ? `${getWsUrl()}?token=${encodeURIComponent(token)}`
      : getWsUrl();
    this.ws = new WebSocket(url);
    this.ws.onmessage = (msg) => {
      try {
        const parsed = JSON.parse(String(msg.data)) as {
          event: BattleEventName;
          payload: BattleEventMap[BattleEventName];
        };
        const set = this.listeners[parsed.event] as
          | Set<BattleEventHandler<typeof parsed.event>>
          | undefined;
        if (!set) return;
        for (const handler of set) {
          handler(parsed.payload as never);
        }
      } catch {
        // Ignora mensagens malformadas
      }
    };
  }

  disconnect(): void {
    this.ws?.close();
    this.ws = null;
  }

  on<K extends BattleEventName>(
    event: K,
    handler: BattleEventHandler<K>,
  ): () => void {
    let set = this.listeners[event] as Set<BattleEventHandler<K>> | undefined;
    if (!set) {
      set = new Set();
      this.listeners[event] = set as never;
    }
    set.add(handler);
    return () => {
      set?.delete(handler);
    };
  }

  private send(event: string, payload: unknown): void {
    if (this.ws?.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify({ event, payload }));
    }
  }

  joinQueue(difficulty: Difficulty): void {
    this.send('queue:join', { difficulty });
  }

  leaveQueue(): void {
    this.send('queue:leave', {});
  }

  startBattle(config: StartBattleConfig): void {
    this.send('room:start', { matchId: config.matchId });
  }

  sendTyping(matchId: string, isTyping: boolean): void {
    this.send('battle:typing', { matchId, isTyping });
  }

  runCode(matchId: string, language: SupportedLanguage, code: string): void {
    this.send('battle:run', { matchId, language, code });
  }

  submitCode(matchId: string, language: SupportedLanguage, code: string): void {
    this.send('battle:submit', { matchId, language, code });
  }

  sendEmote(matchId: string, emoteId: EmoteId): void {
    this.send('battle:emote', { matchId, emoteId });
  }

  forfeit(matchId: string): void {
    this.send('battle:forfeit', { matchId });
  }

  triggerTimeout(): void {
    // Em modo live, o timeout é autoritativo no servidor
  }

  simulateDisconnect(): void {
    // Disponível apenas no simulador mock
  }

  cancelSimulatedDisconnect(): void {
    // Disponível apenas no simulador mock
  }
}

export function createBattleSocketClient(): BattleSocketClient {
  return getApiMode() === 'live'
    ? new LiveBattleSocketClient()
    : new MockBattleSocketClient();
}
