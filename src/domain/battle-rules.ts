import type { MatchFinishReason } from '@/types';
import { TIMER_ALERT_THRESHOLD_SECONDS } from './constants';

export interface PlayerBattleMetrics {
  userId: string;
  passedTests: number;
  totalTests: number;
  submissionsCount: number;
  bestSubmissionElapsedSeconds: number | null;
}

export interface BattleEvaluationResult {
  winnerId: string | null;
  reason: MatchFinishReason;
}

/**
 * Avalia o vencedor de uma batalha 1v1 de forma pura e determinística.
 */
export function evaluateBattleOutcome(
  playerA: PlayerBattleMetrics,
  playerB: PlayerBattleMetrics,
  reason: MatchFinishReason,
  explicitWinnerId?: string | null,
): BattleEvaluationResult {
  if (reason === 'FORFEIT' || reason === 'WALKOVER') {
    return {
      winnerId: explicitWinnerId ?? null,
      reason,
    };
  }

  if (reason === 'SOLVED') {
    if (explicitWinnerId) {
      return { winnerId: explicitWinnerId, reason };
    }
    const aSolved =
      playerA.totalTests > 0 && playerA.passedTests >= playerA.totalTests;
    const bSolved =
      playerB.totalTests > 0 && playerB.passedTests >= playerB.totalTests;

    if (aSolved && !bSolved) return { winnerId: playerA.userId, reason };
    if (bSolved && !aSolved) return { winnerId: playerB.userId, reason };
  }

  // Critério 1 (Timeout): maior quantidade de testes aprovados
  if (playerA.passedTests !== playerB.passedTests) {
    return {
      winnerId:
        playerA.passedTests > playerB.passedTests
          ? playerA.userId
          : playerB.userId,
      reason,
    };
  }

  // Se ambos têm 0 testes aprovados, é empate técnico
  if (playerA.passedTests === 0) {
    return { winnerId: null, reason };
  }

  // Critério 2: menor tempo até atingir a melhor pontuação
  const aTime = playerA.bestSubmissionElapsedSeconds ?? Number.POSITIVE_INFINITY;
  const bTime = playerB.bestSubmissionElapsedSeconds ?? Number.POSITIVE_INFINITY;
  if (aTime !== bTime) {
    return {
      winnerId: aTime < bTime ? playerA.userId : playerB.userId,
      reason,
    };
  }

  // Critério 3: menor número de submissões
  if (playerA.submissionsCount !== playerB.submissionsCount) {
    return {
      winnerId:
        playerA.submissionsCount < playerB.submissionsCount
          ? playerA.userId
          : playerB.userId,
      reason,
    };
  }

  return { winnerId: null, reason };
}

export function calculateRemainingSeconds(
  endsAtIso: string,
  nowMs: number = Date.now(),
): number {
  const endMs = Date.parse(endsAtIso);
  if (Number.isNaN(endMs)) return 0;
  return Math.max(0, Math.ceil((endMs - nowMs) / 1000));
}

export function formatCountdown(totalSeconds: number): string {
  const clamped = Math.max(0, Math.floor(totalSeconds));
  const minutes = Math.floor(clamped / 60);
  const seconds = clamped % 60;
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
}

export function isAlertTimeRemaining(remainingSeconds: number): boolean {
  return (
    remainingSeconds > 0 && remainingSeconds <= TIMER_ALERT_THRESHOLD_SECONDS
  );
}

const ROOM_CODE_REGEX = /^[A-Z0-9]{2}-[A-Z0-9]{4}$/;

export function normalizeRoomCode(rawInput: string): string {
  const trimmed = rawInput.trim().toUpperCase();
  // Permite colar URL completa (ex: https://.../room/CB-7K9P)
  const roomSegmentMatch = trimmed.match(/\/ROOM\/([A-Z0-9-]+)/);
  const candidate = roomSegmentMatch?.[1] ?? trimmed;
  const cleaned = candidate.replace(/[^A-Z0-9-]/g, '');

  if (cleaned.length === 6 && !cleaned.includes('-')) {
    return `${cleaned.slice(0, 2)}-${cleaned.slice(2)}`;
  }

  return cleaned;
}

export function isValidRoomCode(code: string): boolean {
  return ROOM_CODE_REGEX.test(normalizeRoomCode(code));
}
