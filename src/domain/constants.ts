import type { AvatarId, Difficulty, EmoteId, MatchFinishReason } from '@/types';

export interface DifficultyMetadata {
  id: Difficulty;
  label: string;
  rankedDurationMinutes: number;
  description: string;
  badgeVariant: 'emerald' | 'amber' | 'red';
}

export const DIFFICULTY_CONFIG: Record<Difficulty, DifficultyMetadata> = {
  EASY: {
    id: 'EASY',
    label: 'Fácil',
    rankedDurationMinutes: 15,
    description: 'Estruturas básicas, arrays e lógica direta.',
    badgeVariant: 'emerald',
  },
  MEDIUM: {
    id: 'MEDIUM',
    label: 'Médio',
    rankedDurationMinutes: 25,
    description: 'Hash maps, janelas deslizantes, pilhas e ordenação.',
    badgeVariant: 'amber',
  },
  HARD: {
    id: 'HARD',
    label: 'Difícil',
    rankedDurationMinutes: 40,
    description: 'Programação dinâmica, grafos e otimização avançada.',
    badgeVariant: 'red',
  },
};

export const DIFFICULTY_LIST: Difficulty[] = ['EASY', 'MEDIUM', 'HARD'];

export const RECONNECT_WINDOW_SECONDS = 60;
export const TIMER_ALERT_THRESHOLD_SECONDS = 60;
export const EMOTE_COOLDOWN_MS = 3000;
export const PRIVATE_ROOM_MIN_MINUTES = 5;
export const PRIVATE_ROOM_MAX_MINUTES = 90;
export const DEFAULT_STARTING_ELO = 1200;

export const PROFILE_BIO_MAX_LENGTH = 240;
export const PROFILE_LOCATION_MAX_LENGTH = 60;
export const PROFILE_GITHUB_MAX_LENGTH = 39;
export const PROFILE_PHOTO_MAX_SIZE_BYTES = 2 * 1024 * 1024; // 2 MB
export const PROFILE_PHOTO_ACCEPTED_TYPES = [
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
] as const;

export interface EmoteDefinition {
  id: EmoteId;
  label: string;
  symbol: string;
  ariaLabel: string;
}

export const EMOTES: EmoteDefinition[] = [
  { id: 'gg', label: 'GG', symbol: 'GG', ariaLabel: 'Enviar emote GG' },
  { id: 'fire', label: 'Fogo', symbol: '🔥', ariaLabel: 'Enviar emote Fogo' },
  { id: 'sweat', label: 'Tenso', symbol: '😅', ariaLabel: 'Enviar emote Tenso' },
  { id: 'think', label: 'Pensando', symbol: '🤔', ariaLabel: 'Enviar emote Pensando' },
  { id: 'clap', label: 'Boa!', symbol: '👏', ariaLabel: 'Enviar emote Palmas' },
];

export interface AvatarDefinition {
  id: AvatarId;
  label: string;
  glyph: string;
  accentColor: string;
}

export const AVATARS: AvatarDefinition[] = [
  { id: 'cyber-knight', label: 'Cavaleiro Cyber', glyph: '⚔️', accentColor: '#38BDF8' },
  { id: 'neon-mage', label: 'Mago Neon', glyph: '✦', accentColor: '#A855F7' },
  { id: 'pixel-ghost', label: 'Fantasma 8-bit', glyph: '👾', accentColor: '#4ADE80' },
  { id: 'retro-crown', label: 'Coroa Arcade', glyph: '👑', accentColor: '#F59E0B' },
  { id: 'arcade-bot', label: 'Robô Arcade', glyph: '🤖', accentColor: '#38BDF8' },
  { id: 'bit-ninja', label: 'Bit Ninja', glyph: '⚡', accentColor: '#EF4444' },
];

export const FINISH_REASON_LABELS: Record<MatchFinishReason, string> = {
  SOLVED: '100% dos testes aprovados',
  TIMEOUT: 'Tempo esgotado (desempate)',
  FORFEIT: 'Desistência',
  WALKOVER: 'W.O. por desconexão (60s)',
};
