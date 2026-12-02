import type {
  AvatarId,
  LeaderboardResponse,
  MatchDetail,
  MatchHistoryResponse,
  MatchOutcome,
  SupportedLanguage,
  UserProfile,
} from '@/types';
import {
  calculateWinRate,
  updateWinStreak,
  validateProfilePhotoFile,
} from '@/domain';
import {
  buildLeaderboardEntries,
  buildUserMatchHistory,
  getMockDb,
} from '@/mocks/users.mock';
import { ApiClientError, getApiMode, httpRequest } from './api-client';

export interface UpdateProfilePayload {
  username: string;
  email: string;
  avatarId: AvatarId;
  bio?: string;
  favoriteLanguage?: SupportedLanguage | null;
  location?: string;
  githubUsername?: string;
}

export interface ChangePasswordPayload {
  currentPassword: string;
  newPassword: string;
}

export interface ProfileService {
  getProfile(userId?: string): Promise<UserProfile>;
  updateProfile(
    userId: string,
    payload: UpdateProfilePayload,
  ): Promise<UserProfile>;
  uploadAvatar(userId: string, file: File): Promise<UserProfile>;
  removeAvatar(userId: string): Promise<UserProfile>;
  changePassword(
    userId: string,
    payload: ChangePasswordPayload,
  ): Promise<{ message: string }>;
  getLeaderboard(
    page?: number,
    limit?: number,
    currentUserId?: string | null,
  ): Promise<LeaderboardResponse>;
  getMatchHistory(
    userId: string,
    page?: number,
    limit?: number,
  ): Promise<MatchHistoryResponse>;
  getMatchDetail(matchId: string): Promise<MatchDetail>;
  recordCompletedMatch(match: MatchDetail): Promise<void>;
}

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result);
      } else {
        reject(new Error('Não foi possível processar a imagem selecionada.'));
      }
    };
    reader.onerror = () => {
      reject(new Error('Falha ao ler o arquivo de imagem.'));
    };
    reader.readAsDataURL(file);
  });
}

export class MockProfileService implements ProfileService {
  async getProfile(userId?: string): Promise<UserProfile> {
    const db = getMockDb();
    const targetId = userId ?? db.activeUserId;
    const found = db.users.find((u) => u.profile.id === targetId);

    if (!found) {
      throw new ApiClientError('Usuário não encontrado.', 'USER_NOT_FOUND', 404);
    }

    return { ...found.profile, stats: { ...found.profile.stats } };
  }

  async updateProfile(
    userId: string,
    payload: UpdateProfilePayload,
  ): Promise<UserProfile> {
    const db = getMockDb();
    const current = db.users.find((u) => u.profile.id === userId);
    if (!current) {
      throw new ApiClientError('Usuário não encontrado.', 'USER_NOT_FOUND', 404);
    }

    const normalizedUsername = payload.username.trim().toLowerCase();
    const normalizedEmail = payload.email.trim().toLowerCase();

    const usernameConflict = db.users.some(
      (u) =>
        u.profile.id !== userId &&
        u.profile.username.toLowerCase() === normalizedUsername,
    );
    if (usernameConflict) {
      throw new ApiClientError(
        'Este username já está em uso.',
        'USERNAME_TAKEN',
        409,
        { username: 'Este username já está em uso.' },
      );
    }

    const emailConflict = db.users.some(
      (u) =>
        u.profile.id !== userId &&
        u.profile.email.toLowerCase() === normalizedEmail,
    );
    if (emailConflict) {
      throw new ApiClientError(
        'Este e-mail já está em uso.',
        'EMAIL_TAKEN',
        409,
        { email: 'Este e-mail já está em uso.' },
      );
    }

    current.profile.username = payload.username.trim();
    current.profile.email = normalizedEmail;
    current.profile.avatarId = payload.avatarId;

    if (payload.bio !== undefined) {
      current.profile.bio = payload.bio.trim();
    }
    if (payload.favoriteLanguage !== undefined) {
      current.profile.favoriteLanguage = payload.favoriteLanguage;
    }
    if (payload.location !== undefined) {
      current.profile.location = payload.location.trim();
    }
    if (payload.githubUsername !== undefined) {
      current.profile.githubUsername = payload.githubUsername.trim();
    }

    return { ...current.profile, stats: { ...current.profile.stats } };
  }

  async uploadAvatar(userId: string, file: File): Promise<UserProfile> {
    const db = getMockDb();
    const current = db.users.find((u) => u.profile.id === userId);
    if (!current) {
      throw new ApiClientError('Usuário não encontrado.', 'USER_NOT_FOUND', 404);
    }

    const validation = validateProfilePhotoFile(file);
    if (!validation.valid) {
      throw new ApiClientError(validation.error, 'INVALID_AVATAR_FILE', 400, {
        avatar: validation.error,
      });
    }

    try {
      const dataUrl = await readFileAsDataUrl(file);
      current.profile.avatarUrl = dataUrl;
      return { ...current.profile, stats: { ...current.profile.stats } };
    } catch {
      throw new ApiClientError(
        'Não foi possível processar a foto enviada.',
        'AVATAR_READ_ERROR',
        400,
      );
    }
  }

  async removeAvatar(userId: string): Promise<UserProfile> {
    const db = getMockDb();
    const current = db.users.find((u) => u.profile.id === userId);
    if (!current) {
      throw new ApiClientError('Usuário não encontrado.', 'USER_NOT_FOUND', 404);
    }

    current.profile.avatarUrl = null;
    return { ...current.profile, stats: { ...current.profile.stats } };
  }

  async changePassword(
    userId: string,
    payload: ChangePasswordPayload,
  ): Promise<{ message: string }> {
    const db = getMockDb();
    const current = db.users.find((u) => u.profile.id === userId);
    if (!current) {
      throw new ApiClientError('Usuário não encontrado.', 'USER_NOT_FOUND', 404);
    }

    if (current.password !== payload.currentPassword) {
      throw new ApiClientError(
        'Senha atual incorreta.',
        'INVALID_CURRENT_PASSWORD',
        400,
        { currentPassword: 'Senha atual incorreta.' },
      );
    }

    current.password = payload.newPassword;
    return { message: 'Senha alterada com sucesso!' };
  }

  async getLeaderboard(
    page = 1,
    limit = 10,
    currentUserId?: string | null,
  ): Promise<LeaderboardResponse> {
    const all = buildLeaderboardEntries();
    const safeLimit = Math.max(1, limit);
    const total = all.length;
    const totalPages = Math.max(1, Math.ceil(total / safeLimit));
    const safePage = Math.min(Math.max(1, page), totalPages);
    const start = (safePage - 1) * safeLimit;
    const items = all.slice(start, start + safeLimit);
    const currentUserEntry = currentUserId
      ? (all.find((entry) => entry.userId === currentUserId) ?? null)
      : null;

    return {
      items,
      page: safePage,
      limit: safeLimit,
      total,
      totalPages,
      currentUserEntry,
    };
  }

  async getMatchHistory(
    userId: string,
    page = 1,
    limit = 10,
  ): Promise<MatchHistoryResponse> {
    const all = buildUserMatchHistory(userId);
    const safeLimit = Math.max(1, limit);
    const total = all.length;
    const totalPages = Math.max(1, Math.ceil(total / safeLimit));
    const safePage = Math.min(Math.max(1, page), totalPages);
    const start = (safePage - 1) * safeLimit;

    return {
      items: all.slice(start, start + safeLimit),
      page: safePage,
      limit: safeLimit,
      total,
      totalPages,
    };
  }

  async getMatchDetail(matchId: string): Promise<MatchDetail> {
    const db = getMockDb();
    const found = db.matches.find((m) => m.id === matchId);

    if (!found) {
      throw new ApiClientError(
        'Partida não encontrada no histórico.',
        'MATCH_NOT_FOUND',
        404,
      );
    }

    return found;
  }

  async recordCompletedMatch(match: MatchDetail): Promise<void> {
    const db = getMockDb();
    const existingIndex = db.matches.findIndex((m) => m.id === match.id);
    if (existingIndex >= 0) {
      db.matches[existingIndex] = match;
      return;
    }

    db.matches.unshift(match);

    // Atualiza ELO e estatísticas dos usuários registrados envolvidos na partida
    for (const summary of match.players) {
      const stored = db.users.find((u) => u.profile.id === summary.userId);
      if (!stored) continue;

      stored.profile.elo = Math.max(100, stored.profile.elo + summary.eloDelta);
      let outcome: MatchOutcome;
      if (match.winnerId === null) {
        stored.profile.stats.draws += 1;
        outcome = 'DRAW';
      } else if (match.winnerId === summary.userId) {
        stored.profile.stats.wins += 1;
        outcome = 'WIN';
      } else {
        stored.profile.stats.losses += 1;
        outcome = 'LOSS';
      }

      const nextStreaks = updateWinStreak(
        stored.profile.stats.currentWinStreak,
        stored.profile.stats.bestWinStreak,
        outcome,
      );
      stored.profile.stats.currentWinStreak = nextStreaks.currentWinStreak;
      stored.profile.stats.bestWinStreak = nextStreaks.bestWinStreak;

      stored.profile.stats.totalMatches =
        stored.profile.stats.wins +
        stored.profile.stats.losses +
        stored.profile.stats.draws;
      stored.profile.stats.winRate = calculateWinRate(
        stored.profile.stats.wins,
        stored.profile.stats.losses,
        stored.profile.stats.draws,
      );
    }
  }
}

export class LiveProfileService implements ProfileService {
  async getProfile(): Promise<UserProfile> {
    return httpRequest<UserProfile>('/api/users/me');
  }

  async updateProfile(
    _userId: string,
    payload: UpdateProfilePayload,
  ): Promise<UserProfile> {
    return httpRequest<UserProfile>('/api/users/me', {
      method: 'PATCH',
      body: payload,
    });
  }

  async uploadAvatar(_userId: string, file: File): Promise<UserProfile> {
    const validation = validateProfilePhotoFile(file);
    if (!validation.valid) {
      throw new ApiClientError(validation.error, 'INVALID_AVATAR_FILE', 400, {
        avatar: validation.error,
      });
    }
    const formData = new FormData();
    formData.append('avatar', file);
    return httpRequest<UserProfile>('/api/users/me/avatar', {
      method: 'POST',
      body: formData,
    });
  }

  async removeAvatar(): Promise<UserProfile> {
    return httpRequest<UserProfile>('/api/users/me/avatar', {
      method: 'DELETE',
    });
  }

  async changePassword(
    _userId: string,
    payload: ChangePasswordPayload,
  ): Promise<{ message: string }> {
    return httpRequest<{ message: string }>('/api/users/me/password', {
      method: 'PATCH',
      body: payload,
    });
  }

  async getLeaderboard(page = 1, limit = 20): Promise<LeaderboardResponse> {
    return httpRequest<LeaderboardResponse>(
      `/api/leaderboard?page=${page}&limit=${limit}`,
    );
  }

  async getMatchHistory(
    _userId: string,
    page = 1,
    limit = 10,
  ): Promise<MatchHistoryResponse> {
    return httpRequest<MatchHistoryResponse>(
      `/api/matches/history?page=${page}&limit=${limit}`,
    );
  }

  async getMatchDetail(matchId: string): Promise<MatchDetail> {
    return httpRequest<MatchDetail>(
      `/api/matches/${encodeURIComponent(matchId)}`,
    );
  }

  async recordCompletedMatch(): Promise<void> {
    // Em modo live, o backend já persiste automaticamente ao encerrar a partida.
  }
}

let cachedProfileService: ProfileService | null = null;

export function getProfileService(): ProfileService {
  if (!cachedProfileService) {
    cachedProfileService =
      getApiMode() === 'live'
        ? new LiveProfileService()
        : new MockProfileService();
  }
  return cachedProfileService;
}

export function resetProfileServiceInstance(): void {
  cachedProfileService = null;
}
