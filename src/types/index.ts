export type Difficulty = 'EASY' | 'MEDIUM' | 'HARD';

export type MatchMode = 'RANKED' | 'PRIVATE';

export type SupportedLanguage = 'javascript' | 'typescript' | 'python';

export type AvatarId =
  | 'cyber-knight'
  | 'neon-mage'
  | 'pixel-ghost'
  | 'retro-crown'
  | 'arcade-bot'
  | 'bit-ninja';

export type EmoteId = 'gg' | 'fire' | 'sweat' | 'think' | 'clap';

export type OpponentStatus =
  | 'IDLE'
  | 'TYPING'
  | 'RUNNING'
  | 'SUBMITTING'
  | 'DISCONNECTED';

export type MatchFinishReason = 'SOLVED' | 'TIMEOUT' | 'FORFEIT' | 'WALKOVER';

export type MatchOutcome = 'WIN' | 'LOSS' | 'DRAW';

export interface UserStats {
  wins: number;
  losses: number;
  draws: number;
  totalMatches: number;
  winRate: number;
  currentWinStreak: number;
  bestWinStreak: number;
}

export interface UserProfile {
  id: string;
  username: string;
  email: string;
  avatarId: AvatarId;
  avatarUrl?: string | null;
  bio?: string;
  favoriteLanguage?: SupportedLanguage | null;
  location?: string;
  githubUsername?: string;
  elo: number;
  stats: UserStats;
  createdAt: string;
}

export interface AuthSession {
  accessToken: string;
  user: UserProfile;
}

export interface ProblemExample {
  input: string;
  output: string;
  explanation?: string;
}

export interface ProblemTestCase {
  id: string;
  inputDisplay: string;
  args: unknown[];
  expected: unknown;
  expectedDisplay: string;
  isPublic: boolean;
}

export interface Problem {
  id: string;
  slug: string;
  title: string;
  difficulty: Difficulty;
  description: string;
  functionName: string;
  constraints: string[];
  examples: ProblemExample[];
  starterCode: Record<SupportedLanguage, string>;
  referenceSolutions: Record<SupportedLanguage, string>;
  testCases: ProblemTestCase[];
}

export interface TestCaseResult {
  testCaseId: string;
  passed: boolean;
  inputDisplay: string;
  expectedDisplay: string;
  actualDisplay: string;
  error?: string;
}

export interface BattlePlayerBrief {
  userId: string;
  username: string;
  avatarId: AvatarId;
  avatarUrl?: string | null;
  elo: number;
}

export interface RoomPlayer extends BattlePlayerBrief {
  isHost: boolean;
  isReady: boolean;
}

export type RoomStatus = 'WAITING' | 'STARTING' | 'IN_BATTLE';

export interface PrivateRoom {
  code: string;
  inviteUrl: string;
  hostId: string;
  difficulty: Difficulty;
  durationMinutes: number;
  status: RoomStatus;
  players: RoomPlayer[];
  createdAt: string;
}

export interface LeaderboardEntry {
  rank: number;
  userId: string;
  username: string;
  avatarId: AvatarId;
  avatarUrl?: string | null;
  elo: number;
  wins: number;
  losses: number;
  draws: number;
  winRate: number;
  bestWinStreak?: number;
}

export interface LeaderboardResponse {
  items: LeaderboardEntry[];
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  currentUserEntry: LeaderboardEntry | null;
}

export interface MatchHistoryItem {
  id: string;
  mode: MatchMode;
  difficulty: Difficulty;
  problemTitle: string;
  opponentUsername: string;
  opponentElo: number;
  outcome: MatchOutcome;
  reason: MatchFinishReason;
  eloDelta: number;
  durationSeconds: number;
  playedAt: string;
}

export interface MatchHistoryResponse {
  items: MatchHistoryItem[];
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface MatchPlayerSummary {
  userId: string;
  username: string;
  avatarId: AvatarId;
  avatarUrl?: string | null;
  eloBefore: number;
  eloDelta: number;
  passedTests: number;
  totalTests: number;
  submissionsCount: number;
  bestSubmissionElapsedSeconds: number | null;
  finalLanguage: SupportedLanguage;
  finalCode: string;
}

export interface MatchDetail {
  id: string;
  mode: MatchMode;
  difficulty: Difficulty;
  reason: MatchFinishReason;
  winnerId: string | null;
  startedAt: string;
  finishedAt: string;
  durationLimitSeconds: number;
  problem: Problem;
  players: [MatchPlayerSummary, MatchPlayerSummary];
}

// WebSocket Events (Server -> Client)
export interface QueueMatchedEvent {
  matchId: string;
  opponent: BattlePlayerBrief;
}

export interface BattleStartedEvent {
  matchId: string;
  mode: MatchMode;
  difficulty: Difficulty;
  problem: Problem;
  startedAt: string;
  endsAt: string;
  durationLimitSeconds: number;
  players: [BattlePlayerBrief, BattlePlayerBrief];
}

export interface OpponentStatusEvent {
  status: OpponentStatus;
}

export interface OpponentProgressEvent {
  passedTests: number;
  totalTests: number;
  submissionsCount: number;
}

export interface BattleRunResultEvent {
  status: 'PASSED' | 'FAILED' | 'ERROR';
  results: TestCaseResult[];
  runtimeMs: number;
  stderr?: string;
}

export interface BattleSubmitResultEvent {
  status: 'ACCEPTED' | 'WRONG_ANSWER' | 'RUNTIME_ERROR';
  passedTests: number;
  totalTests: number;
  failedCasePreview?: TestCaseResult;
  runtimeMs: number;
  stderr?: string;
}

export interface BattleEmoteEvent {
  senderId: string;
  emoteId: EmoteId;
  sentAt: string;
}

export interface BattleReconnectCountdownEvent {
  disconnectedUserId: string;
  remainingSeconds: number;
  cancelled?: boolean;
}

export interface BattleFinishedEvent {
  matchId: string;
  reason: MatchFinishReason;
  winnerId: string | null;
  eloDelta: number;
  matchSummaryUrl: string;
}

export interface ApiErrorPayload {
  code: string;
  message: string;
  fieldErrors?: Record<string, string>;
}
