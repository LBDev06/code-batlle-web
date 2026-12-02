import type { MatchMode, MatchOutcome } from '@/types';
import type { PixelBadgeVariant } from '@/components/ui';

export interface RankTier {
  id: string;
  label: string;
  minElo: number;
  badgeVariant: PixelBadgeVariant;
}

const RANK_TIERS: RankTier[] = [
  { id: 'master', label: 'Mestre Pixel', minElo: 2000, badgeVariant: 'purple' },
  { id: 'diamond', label: 'Diamante', minElo: 1750, badgeVariant: 'cyan' },
  { id: 'platinum', label: 'Platina', minElo: 1500, badgeVariant: 'emerald' },
  { id: 'gold', label: 'Ouro', minElo: 1300, badgeVariant: 'amber' },
  { id: 'silver', label: 'Prata', minElo: 1100, badgeVariant: 'neutral' },
  { id: 'bronze', label: 'Bronze', minElo: 0, badgeVariant: 'red' },
];

export function getRankTier(elo: number): RankTier {
  for (const tier of RANK_TIERS) {
    if (elo >= tier.minElo) {
      return tier;
    }
  }
  return RANK_TIERS[RANK_TIERS.length - 1]!;
}

export interface RankTierProgress {
  currentTier: RankTier;
  nextTier: RankTier | null;
  progressPercent: number;
  eloToNextTier: number;
}

export function getRankTierProgress(elo: number): RankTierProgress {
  const currentIndex = RANK_TIERS.findIndex((tier) => elo >= tier.minElo);
  const resolvedIndex =
    currentIndex === -1 ? RANK_TIERS.length - 1 : currentIndex;
  const currentTier = RANK_TIERS[resolvedIndex]!;
  const nextTier = resolvedIndex > 0 ? RANK_TIERS[resolvedIndex - 1]! : null;

  if (!nextTier) {
    return {
      currentTier,
      nextTier: null,
      progressPercent: 100,
      eloToNextTier: 0,
    };
  }

  const span = Math.max(1, nextTier.minElo - currentTier.minElo);
  const gained = Math.max(0, elo - currentTier.minElo);
  const progressPercent = Math.min(100, Math.round((gained / span) * 100));
  const eloToNextTier = Math.max(0, nextTier.minElo - elo);

  return {
    currentTier,
    nextTier,
    progressPercent,
    eloToNextTier,
  };
}

export interface WinStreakMetrics {
  currentWinStreak: number;
  bestWinStreak: number;
}

export function updateWinStreak(
  currentWinStreak: number,
  bestWinStreak: number,
  outcome: MatchOutcome,
): WinStreakMetrics {
  const safeCurrent = Math.max(0, currentWinStreak);
  const safeBest = Math.max(safeCurrent, bestWinStreak);

  if (outcome === 'WIN') {
    const nextCurrent = safeCurrent + 1;
    return {
      currentWinStreak: nextCurrent,
      bestWinStreak: Math.max(safeBest, nextCurrent),
    };
  }

  return {
    currentWinStreak: 0,
    bestWinStreak: safeBest,
  };
}

export function calculateWinStreaksFromHistory(
  outcomesNewestFirst: MatchOutcome[],
): WinStreakMetrics {
  let currentWinStreak = 0;
  let countingCurrent = true;
  let runningStreak = 0;
  let bestWinStreak = 0;

  for (const outcome of outcomesNewestFirst) {
    if (outcome === 'WIN') {
      if (countingCurrent) {
        currentWinStreak += 1;
      }
      runningStreak += 1;
      if (runningStreak > bestWinStreak) {
        bestWinStreak = runningStreak;
      }
    } else {
      countingCurrent = false;
      runningStreak = 0;
    }
  }

  return { currentWinStreak, bestWinStreak };
}

const ELO_K_FACTOR = 32;

export function calculateEloDelta(
  playerElo: number,
  opponentElo: number,
  outcome: MatchOutcome,
  mode: MatchMode = 'RANKED',
): number {
  if (mode === 'PRIVATE') {
    return 0;
  }

  const expectedScore = 1 / (1 + Math.pow(10, (opponentElo - playerElo) / 400));
  const actualScore = outcome === 'WIN' ? 1 : outcome === 'DRAW' ? 0.5 : 0;
  return Math.round(ELO_K_FACTOR * (actualScore - expectedScore));
}

export function formatEloDelta(delta: number): string {
  if (delta > 0) return `+${delta}`;
  if (delta < 0) return `${delta}`;
  return '0';
}

export function calculateWinRate(
  wins: number,
  losses: number,
  draws: number,
): number {
  const total = wins + losses + draws;
  if (total <= 0) return 0;
  return Number(((wins / total) * 100).toFixed(1));
}
