import type {
  BattlePlayerBrief,
  EmoteId,
  OpponentStatus,
} from '@/types';

export interface OpponentBotCallbacks {
  onStatusChange: (status: OpponentStatus) => void;
  onProgress: (
    passedTests: number,
    totalTests: number,
    submissionsCount: number,
  ) => void;
  onEmote: (emoteId: EmoteId) => void;
  onSolved: () => void;
}

const BOT_POOL: BattlePlayerBrief[] = [
  { userId: 'usr_top06', username: 'byte_ninja', avatarId: 'pixel-ghost', elo: 1475 },
  { userId: 'usr_top11', username: 'async_fox', avatarId: 'neon-mage', elo: 1510 },
  { userId: 'usr_top14', username: 'tree_walker', avatarId: 'arcade-bot', elo: 1395 },
  { userId: 'usr_top16', username: 'loop_runner', avatarId: 'bit-ninja', elo: 1350 },
];

const BOT_EMOTES: EmoteId[] = ['gg', 'fire', 'think', 'sweat', 'clap'];

export function pickMockOpponent(seed = 0): BattlePlayerBrief {
  return BOT_POOL[Math.abs(seed) % BOT_POOL.length]!;
}

/**
 * Simulador determinístico de adversário em tempo real.
 * Emite transições de status (TYPING -> RUNNING -> SUBMITTING), progresso incremental e emotes.
 */
export class OpponentBotSimulator {
  private timer: ReturnType<typeof setInterval> | null = null;
  private step = 0;
  private passedTests = 0;
  private submissionsCount = 0;
  private pausedForDisconnect = false;

  constructor(
    private readonly totalTests: number,
    private readonly callbacks: OpponentBotCallbacks,
    private readonly tickMs = 4500,
  ) {}

  start(): void {
    this.stop();
    this.step = 0;
    this.passedTests = 0;
    this.submissionsCount = 0;
    this.pausedForDisconnect = false;

    this.callbacks.onStatusChange('TYPING');

    this.timer = setInterval(() => {
      if (this.pausedForDisconnect) return;
      this.advanceTick();
    }, this.tickMs);
  }

  setDisconnected(disconnected: boolean): void {
    this.pausedForDisconnect = disconnected;
    if (disconnected) {
      this.callbacks.onStatusChange('DISCONNECTED');
    } else {
      this.callbacks.onStatusChange('TYPING');
    }
  }

  getMetrics(): { passedTests: number; submissionsCount: number } {
    return {
      passedTests: this.passedTests,
      submissionsCount: this.submissionsCount,
    };
  }

  stop(): void {
    if (this.timer) {
      clearInterval(this.timer);
      this.timer = null;
    }
  }

  private advanceTick(): void {
    this.step += 1;

    if (this.step % 5 === 2) {
      const emote = BOT_EMOTES[this.step % BOT_EMOTES.length]!;
      this.callbacks.onEmote(emote);
    }

    const phase = this.step % 4;
    if (phase === 1) {
      this.callbacks.onStatusChange('TYPING');
      return;
    }

    if (phase === 2) {
      this.callbacks.onStatusChange('RUNNING');
      return;
    }

    if (phase === 3) {
      this.callbacks.onStatusChange('SUBMITTING');
      this.submissionsCount += 1;

      // Avança gradualmente até quase concluir, permitindo ao usuário disputar a vitória
      const increment = this.passedTests + 2 < this.totalTests ? 2 : 1;
      const nextPassed = Math.min(this.totalTests, this.passedTests + increment);

      // Só fecha 100% após várias iterações para dar tempo confortável na partida mockada
      if (nextPassed >= this.totalTests && this.step < 24) {
        this.passedTests = Math.max(0, this.totalTests - 1);
      } else {
        this.passedTests = nextPassed;
      }

      this.callbacks.onProgress(
        this.passedTests,
        this.totalTests,
        this.submissionsCount,
      );

      if (this.passedTests >= this.totalTests) {
        this.stop();
        this.callbacks.onSolved();
      }
      return;
    }

    this.callbacks.onStatusChange('IDLE');
  }
}
