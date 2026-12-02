import type { AuthSession, UserProfile } from '@/types';
import { DEFAULT_STARTING_ELO } from '@/domain';
import { getMockDb } from '@/mocks/users.mock';
import { ApiClientError, getApiMode, httpRequest } from './api-client';

export interface RegisterPayload {
  username: string;
  email: string;
  password: string;
}

export interface LoginPayload {
  identifier: string;
  password: string;
}

export interface ResetPasswordPayload {
  token: string;
  newPassword: string;
}

export interface AuthService {
  register(payload: RegisterPayload): Promise<AuthSession>;
  login(payload: LoginPayload): Promise<AuthSession>;
  logout(): Promise<void>;
  forgotPassword(email: string): Promise<{ message: string; mockResetToken?: string }>;
  resetPassword(payload: ResetPasswordPayload): Promise<{ message: string }>;
  getCurrentSession(): Promise<AuthSession | null>;
}

const STORAGE_SESSION_KEY = 'code_battle_mock_user_id';

function saveMockSessionId(userId: string | null): void {
  if (typeof window === 'undefined') return;
  try {
    if (userId) {
      window.localStorage.setItem(STORAGE_SESSION_KEY, userId);
    } else {
      window.localStorage.removeItem(STORAGE_SESSION_KEY);
    }
  } catch {
    // Ignora falhas de storage em contextos restritos
  }
}

function readMockSessionId(): string | null {
  if (typeof window === 'undefined') return null;
  try {
    return window.localStorage.getItem(STORAGE_SESSION_KEY);
  } catch {
    return null;
  }
}

export class MockAuthService implements AuthService {
  async register(payload: RegisterPayload): Promise<AuthSession> {
    const db = getMockDb();
    const normalizedUsername = payload.username.trim().toLowerCase();
    const normalizedEmail = payload.email.trim().toLowerCase();

    const usernameExists = db.users.some(
      (u) => u.profile.username.toLowerCase() === normalizedUsername,
    );
    if (usernameExists) {
      throw new ApiClientError(
        'Este nome de usuário já está em uso.',
        'USERNAME_TAKEN',
        409,
        { username: 'Este nome de usuário já está em uso.' },
      );
    }

    const emailExists = db.users.some(
      (u) => u.profile.email.toLowerCase() === normalizedEmail,
    );
    if (emailExists) {
      throw new ApiClientError(
        'Este e-mail já está cadastrado.',
        'EMAIL_TAKEN',
        409,
        { email: 'Este e-mail já está cadastrado.' },
      );
    }

    const newProfile: UserProfile = {
      id: `usr_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
      username: payload.username.trim(),
      email: normalizedEmail,
      avatarId: 'cyber-knight',
      avatarUrl: null,
      bio: '',
      favoriteLanguage: null,
      location: '',
      githubUsername: '',
      elo: DEFAULT_STARTING_ELO,
      stats: {
        wins: 0,
        losses: 0,
        draws: 0,
        totalMatches: 0,
        winRate: 0,
        currentWinStreak: 0,
        bestWinStreak: 0,
      },
      createdAt: new Date().toISOString(),
    };

    db.users.push({ profile: newProfile, password: payload.password });
    db.activeUserId = newProfile.id;
    saveMockSessionId(newProfile.id);

    return {
      accessToken: `mock-jwt-${newProfile.id}`,
      user: { ...newProfile, stats: { ...newProfile.stats } },
    };
  }

  async login(payload: LoginPayload): Promise<AuthSession> {
    const db = getMockDb();
    const identifier = payload.identifier.trim().toLowerCase();

    const found = db.users.find(
      (u) =>
        u.profile.username.toLowerCase() === identifier ||
        u.profile.email.toLowerCase() === identifier,
    );

    if (!found || found.password !== payload.password) {
      throw new ApiClientError(
        'Credenciais inválidas. Verifique seu username/e-mail e senha.',
        'INVALID_CREDENTIALS',
        401,
      );
    }

    db.activeUserId = found.profile.id;
    saveMockSessionId(found.profile.id);

    return {
      accessToken: `mock-jwt-${found.profile.id}`,
      user: { ...found.profile, stats: { ...found.profile.stats } },
    };
  }

  async logout(): Promise<void> {
    const db = getMockDb();
    db.activeUserId = null;
    saveMockSessionId(null);
  }

  async forgotPassword(
    email: string,
  ): Promise<{ message: string; mockResetToken?: string }> {
    const db = getMockDb();
    const normalizedEmail = email.trim().toLowerCase();
    const found = db.users.find(
      (u) => u.profile.email.toLowerCase() === normalizedEmail,
    );

    const generatedToken = 'CB-RESET-2026';
    if (found) {
      db.resetTokens[generatedToken] = normalizedEmail;
    }

    return {
      message:
        'Se o e-mail estiver cadastrado, enviamos um código de recuperação para sua caixa de entrada.',
      mockResetToken: found ? generatedToken : undefined,
    };
  }

  async resetPassword(
    payload: ResetPasswordPayload,
  ): Promise<{ message: string }> {
    const db = getMockDb();
    const token = payload.token.trim().toUpperCase();
    const email = db.resetTokens[token];

    if (!email) {
      throw new ApiClientError(
        'Código de recuperação inválido ou expirado.',
        'INVALID_RESET_TOKEN',
        400,
        { token: 'Código de recuperação inválido ou expirado.' },
      );
    }

    const user = db.users.find((u) => u.profile.email.toLowerCase() === email);
    if (!user) {
      throw new ApiClientError(
        'Conta não encontrada para este código.',
        'USER_NOT_FOUND',
        404,
      );
    }

    user.password = payload.newPassword;
    delete db.resetTokens[token];

    return { message: 'Senha redefinida com sucesso! Você já pode entrar.' };
  }

  async getCurrentSession(): Promise<AuthSession | null> {
    const db = getMockDb();
    const id = db.activeUserId ?? readMockSessionId();
    if (!id) return null;

    const user = db.users.find((u) => u.profile.id === id);
    if (!user) {
      saveMockSessionId(null);
      return null;
    }

    db.activeUserId = user.profile.id;
    return {
      accessToken: `mock-jwt-${user.profile.id}`,
      user: { ...user.profile, stats: { ...user.profile.stats } },
    };
  }
}

export class LiveAuthService implements AuthService {
  async register(payload: RegisterPayload): Promise<AuthSession> {
    return httpRequest<AuthSession>('/api/auth/register', {
      method: 'POST',
      body: payload,
    });
  }

  async login(payload: LoginPayload): Promise<AuthSession> {
    return httpRequest<AuthSession>('/api/auth/login', {
      method: 'POST',
      body: payload,
    });
  }

  async logout(): Promise<void> {
    await httpRequest<void>('/api/auth/logout', { method: 'POST' });
  }

  async forgotPassword(email: string): Promise<{ message: string }> {
    return httpRequest<{ message: string }>('/api/auth/forgot-password', {
      method: 'POST',
      body: { email },
    });
  }

  async resetPassword(
    payload: ResetPasswordPayload,
  ): Promise<{ message: string }> {
    return httpRequest<{ message: string }>('/api/auth/reset-password', {
      method: 'POST',
      body: payload,
    });
  }

  async getCurrentSession(): Promise<AuthSession | null> {
    try {
      const user = await httpRequest<UserProfile>('/api/users/me');
      return { accessToken: '', user };
    } catch {
      return null;
    }
  }
}

let cachedAuthService: AuthService | null = null;

export function getAuthService(): AuthService {
  if (!cachedAuthService) {
    cachedAuthService =
      getApiMode() === 'live' ? new LiveAuthService() : new MockAuthService();
  }
  return cachedAuthService;
}

export function resetAuthServiceInstance(): void {
  cachedAuthService = null;
}
