import type {
  AvatarId,
  LeaderboardEntry,
  MatchDetail,
  MatchHistoryItem,
  PrivateRoom,
  UserProfile,
} from '@/types';
import { calculateWinRate } from '@/domain';
import { MOCK_PROBLEMS } from './problems.mock';

export interface StoredMockUser {
  profile: UserProfile;
  password: string;
}

const SEED_LEADERBOARD_PLAYERS: Array<{
  id: string;
  username: string;
  avatarId: AvatarId;
  elo: number;
  wins: number;
  losses: number;
  draws: number;
  bestWinStreak: number;
}> = [
  { id: 'usr_top01', username: 'algo_master', avatarId: 'retro-crown', elo: 2210, wins: 92, losses: 18, draws: 4, bestWinStreak: 16 },
  { id: 'usr_top02', username: 'bit_shogun', avatarId: 'bit-ninja', elo: 2145, wins: 81, losses: 21, draws: 3, bestWinStreak: 14 },
  { id: 'usr_top03', username: 'neon_lambda', avatarId: 'neon-mage', elo: 2060, wins: 74, losses: 24, draws: 5, bestWinStreak: 12 },
  { id: 'usr_top04', username: 'rust_paladin', avatarId: 'cyber-knight', elo: 1940, wins: 66, losses: 29, draws: 2, bestWinStreak: 11 },
  { id: 'usr_top05', username: 'dp_wizard', avatarId: 'neon-mage', elo: 1885, wins: 61, losses: 30, draws: 4, bestWinStreak: 10 },
  { id: 'usr_top06', username: 'byte_ninja', avatarId: 'pixel-ghost', elo: 1810, wins: 54, losses: 28, draws: 3, bestWinStreak: 9 },
  { id: 'usr_top07', username: 'stack_hero', avatarId: 'arcade-bot', elo: 1765, wins: 49, losses: 26, draws: 6, bestWinStreak: 8 },
  { id: 'usr_top08', username: 'graph_rider', avatarId: 'bit-ninja', elo: 1710, wins: 45, losses: 29, draws: 2, bestWinStreak: 8 },
  { id: 'usr_top09', username: 'vim_samurai', avatarId: 'cyber-knight', elo: 1660, wins: 42, losses: 30, draws: 4, bestWinStreak: 7 },
  { id: 'usr_top10', username: 'hash_queen', avatarId: 'retro-crown', elo: 1615, wins: 39, losses: 27, draws: 3, bestWinStreak: 9 },
  { id: 'usr_top11', username: 'async_fox', avatarId: 'pixel-ghost', elo: 1570, wins: 36, losses: 28, draws: 2, bestWinStreak: 6 },
  { id: 'usr_top12', username: 'binary_wolf', avatarId: 'arcade-bot', elo: 1525, wins: 33, losses: 26, draws: 5, bestWinStreak: 6 },
  { id: 'usr_top13', username: 'pixel_dev', avatarId: 'cyber-knight', elo: 1440, wins: 19, losses: 11, draws: 2, bestWinStreak: 7 },
  { id: 'usr_top14', username: 'tree_walker', avatarId: 'neon-mage', elo: 1395, wins: 25, losses: 22, draws: 3, bestWinStreak: 5 },
  { id: 'usr_top15', username: 'regex_ghost', avatarId: 'pixel-ghost', elo: 1360, wins: 22, losses: 21, draws: 1, bestWinStreak: 5 },
  { id: 'usr_top16', username: 'loop_runner', avatarId: 'arcade-bot', elo: 1320, wins: 20, losses: 19, draws: 4, bestWinStreak: 4 },
  { id: 'usr_top17', username: 'cache_monk', avatarId: 'cyber-knight', elo: 1285, wins: 17, losses: 18, draws: 2, bestWinStreak: 4 },
  { id: 'usr_top18', username: 'null_slayer', avatarId: 'bit-ninja', elo: 1240, wins: 15, losses: 16, draws: 3, bestWinStreak: 4 },
  { id: 'usr_top19', username: 'syntax_kid', avatarId: 'pixel-ghost', elo: 1190, wins: 12, losses: 15, draws: 2, bestWinStreak: 3 },
  { id: 'usr_top20', username: 'git_goblin', avatarId: 'arcade-bot', elo: 1150, wins: 11, losses: 16, draws: 1, bestWinStreak: 3 },
  { id: 'usr_top21', username: 'array_rookie', avatarId: 'cyber-knight', elo: 1105, wins: 9, losses: 14, draws: 2, bestWinStreak: 3 },
  { id: 'usr_top22', username: 'debug_duck', avatarId: 'retro-crown', elo: 1055, wins: 8, losses: 15, draws: 1, bestWinStreak: 2 },
  { id: 'usr_top23', username: 'css_knight', avatarId: 'neon-mage', elo: 1010, wins: 6, losses: 14, draws: 2, bestWinStreak: 2 },
  { id: 'usr_top24', username: 'hello_worlder', avatarId: 'pixel-ghost', elo: 960, wins: 4, losses: 12, draws: 1, bestWinStreak: 2 },
];

function createSeedUsers(): StoredMockUser[] {
  const demoUser: StoredMockUser = {
    password: 'Battle123',
    profile: {
      id: 'usr_top13',
      username: 'pixel_dev',
      email: 'dev@codebattle.dev',
      avatarId: 'cyber-knight',
      avatarUrl: null,
      bio: 'Engenheiro full-stack apaixonado por algoritmos, grafos e programação dinâmica. Sempre pronto para um duelo 1v1.',
      favoriteLanguage: 'typescript',
      location: 'São Paulo, BR',
      githubUsername: 'pixel-dev',
      elo: 1440,
      stats: {
        wins: 19,
        losses: 11,
        draws: 2,
        totalMatches: 32,
        winRate: calculateWinRate(19, 11, 2),
        currentWinStreak: 3,
        bestWinStreak: 7,
      },
      createdAt: '2026-01-15T10:00:00.000Z',
    },
  };

  return [demoUser];
}

function createSeedMatches(): MatchDetail[] {
  const twoSum = MOCK_PROBLEMS[0]!;
  const brackets = MOCK_PROBLEMS[2]!;
  const coinChange = MOCK_PROBLEMS[4]!;

  return [
    {
      id: 'match_seed_001',
      mode: 'RANKED',
      difficulty: 'EASY',
      reason: 'SOLVED',
      winnerId: 'usr_top13',
      startedAt: '2026-06-01T18:10:00.000Z',
      finishedAt: '2026-06-01T18:14:22.000Z',
      durationLimitSeconds: 900,
      problem: twoSum,
      players: [
        {
          userId: 'usr_top13',
          username: 'pixel_dev',
          avatarId: 'cyber-knight',
          eloBefore: 1422,
          eloDelta: 18,
          passedTests: 6,
          totalTests: 6,
          submissionsCount: 1,
          bestSubmissionElapsedSeconds: 262,
          finalLanguage: 'typescript',
          finalCode: twoSum.referenceSolutions.typescript,
        },
        {
          userId: 'usr_top14',
          username: 'tree_walker',
          avatarId: 'neon-mage',
          eloBefore: 1413,
          eloDelta: -18,
          passedTests: 4,
          totalTests: 6,
          submissionsCount: 2,
          bestSubmissionElapsedSeconds: 230,
          finalLanguage: 'python',
          finalCode: `def twoSum(nums, target):\n    for i in range(len(nums)):\n        for j in range(i + 1, len(nums)):\n            if nums[i] + nums[j] == target:\n                return [i, j]\n    return []\n`,
        },
      ],
    },
    {
      id: 'match_seed_002',
      mode: 'RANKED',
      difficulty: 'MEDIUM',
      reason: 'TIMEOUT',
      winnerId: 'usr_top06',
      startedAt: '2026-05-30T21:00:00.000Z',
      finishedAt: '2026-05-30T21:25:00.000Z',
      durationLimitSeconds: 1500,
      problem: brackets,
      players: [
        {
          userId: 'usr_top13',
          username: 'pixel_dev',
          avatarId: 'cyber-knight',
          eloBefore: 1435,
          eloDelta: -13,
          passedTests: 6,
          totalTests: 8,
          submissionsCount: 3,
          bestSubmissionElapsedSeconds: 1210,
          finalLanguage: 'javascript',
          finalCode: `function isValidBrackets(s) {\n  const stack = [];\n  for (const ch of s) {\n    if (ch === '(' || ch === '[' || ch === '{') stack.push(ch);\n    else stack.pop();\n  }\n  return stack.length === 0;\n}\n`,
        },
        {
          userId: 'usr_top06',
          username: 'byte_ninja',
          avatarId: 'pixel-ghost',
          eloBefore: 1797,
          eloDelta: 13,
          passedTests: 7,
          totalTests: 8,
          submissionsCount: 2,
          bestSubmissionElapsedSeconds: 980,
          finalLanguage: 'python',
          finalCode: brackets.referenceSolutions.python,
        },
      ],
    },
    {
      id: 'match_seed_003',
      mode: 'PRIVATE',
      difficulty: 'HARD',
      reason: 'SOLVED',
      winnerId: 'usr_top13',
      startedAt: '2026-05-28T16:00:00.000Z',
      finishedAt: '2026-05-28T16:19:45.000Z',
      durationLimitSeconds: 2400,
      problem: coinChange,
      players: [
        {
          userId: 'usr_top13',
          username: 'pixel_dev',
          avatarId: 'cyber-knight',
          eloBefore: 1435,
          eloDelta: 0,
          passedTests: 8,
          totalTests: 8,
          submissionsCount: 2,
          bestSubmissionElapsedSeconds: 1185,
          finalLanguage: 'javascript',
          finalCode: coinChange.referenceSolutions.javascript,
        },
        {
          userId: 'usr_top11',
          username: 'async_fox',
          avatarId: 'pixel-ghost',
          eloBefore: 1570,
          eloDelta: 0,
          passedTests: 5,
          totalTests: 8,
          submissionsCount: 4,
          bestSubmissionElapsedSeconds: 1100,
          finalLanguage: 'typescript',
          finalCode: coinChange.starterCode.typescript,
        },
      ],
    },
  ];
}

export interface MockDatabaseState {
  users: StoredMockUser[];
  activeUserId: string | null;
  resetTokens: Record<string, string>; // token -> email
  rooms: Record<string, PrivateRoom>;
  matches: MatchDetail[];
  leaderboardSeed: typeof SEED_LEADERBOARD_PLAYERS;
}

function createInitialDb(): MockDatabaseState {
  return {
    users: createSeedUsers(),
    activeUserId: null,
    resetTokens: {
      'CB-RESET-2026': 'dev@codebattle.dev',
    },
    rooms: {
      'CB-7K9P': {
        code: 'CB-7K9P',
        inviteUrl: '/room/CB-7K9P',
        hostId: 'usr_top06',
        difficulty: 'MEDIUM',
        durationMinutes: 25,
        status: 'WAITING',
        players: [
          {
            userId: 'usr_top06',
            username: 'byte_ninja',
            avatarId: 'pixel-ghost',
            elo: 1810,
            isHost: true,
            isReady: true,
          },
        ],
        createdAt: '2026-06-01T12:00:00.000Z',
      },
    },
    matches: createSeedMatches(),
    leaderboardSeed: SEED_LEADERBOARD_PLAYERS.map((p) => ({ ...p })),
  };
}

let mockDb: MockDatabaseState = createInitialDb();

export function getMockDb(): MockDatabaseState {
  return mockDb;
}

export function resetMockDatabase(): void {
  mockDb = createInitialDb();
}

export function getActiveMockUser(): StoredMockUser | null {
  if (!mockDb.activeUserId) return null;
  return (
    mockDb.users.find((u) => u.profile.id === mockDb.activeUserId) ?? null
  );
}

export function buildLeaderboardEntries(): LeaderboardEntry[] {
  const map = new Map<string, Omit<LeaderboardEntry, 'rank'>>();

  for (const seed of mockDb.leaderboardSeed) {
    map.set(seed.id, {
      userId: seed.id,
      username: seed.username,
      avatarId: seed.avatarId,
      avatarUrl: null,
      elo: seed.elo,
      wins: seed.wins,
      losses: seed.losses,
      draws: seed.draws,
      winRate: calculateWinRate(seed.wins, seed.losses, seed.draws),
      bestWinStreak: seed.bestWinStreak,
    });
  }

  for (const stored of mockDb.users) {
    const p = stored.profile;
    map.set(p.id, {
      userId: p.id,
      username: p.username,
      avatarId: p.avatarId,
      avatarUrl: p.avatarUrl ?? null,
      elo: p.elo,
      wins: p.stats.wins,
      losses: p.stats.losses,
      draws: p.stats.draws,
      winRate: p.stats.winRate,
      bestWinStreak: p.stats.bestWinStreak,
    });
  }

  return Array.from(map.values())
    .sort((a, b) => b.elo - a.elo || b.wins - a.wins)
    .map((entry, idx) => ({
      ...entry,
      rank: idx + 1,
    }));
}

export function buildUserMatchHistory(userId: string): MatchHistoryItem[] {
  return mockDb.matches
    .filter((m) => m.players.some((p) => p.userId === userId))
    .sort((a, b) => Date.parse(b.finishedAt) - Date.parse(a.finishedAt))
    .map((match) => {
      const me = match.players.find((p) => p.userId === userId)!;
      const opponent = match.players.find((p) => p.userId !== userId)!;
      const outcome =
        match.winnerId === null
          ? 'DRAW'
          : match.winnerId === userId
            ? 'WIN'
            : 'LOSS';
      const durationSeconds = Math.max(
        1,
        Math.round(
          (Date.parse(match.finishedAt) - Date.parse(match.startedAt)) / 1000,
        ),
      );

      return {
        id: match.id,
        mode: match.mode,
        difficulty: match.difficulty,
        problemTitle: match.problem.title,
        opponentUsername: opponent.username,
        opponentElo: opponent.eloBefore,
        outcome,
        reason: match.reason,
        eloDelta: me.eloDelta,
        durationSeconds,
        playedAt: match.finishedAt,
      };
    });
}
