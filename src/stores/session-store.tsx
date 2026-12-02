'use client';

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import type {
  BattlePlayerBrief,
  Difficulty,
  MatchMode,
  UserProfile,
} from '@/types';
import {
  getAuthService,
  getProfileService,
  type LoginPayload,
  type RegisterPayload,
} from '@/services';

export interface PendingBattleLaunch {
  matchId: string;
  mode: MatchMode;
  difficulty: Difficulty;
  durationMinutes: number;
  opponent?: BattlePlayerBrief;
}

interface SessionContextValue {
  user: UserProfile | null;
  accessToken: string | null;
  isHydrated: boolean;
  pendingBattle: PendingBattleLaunch | null;
  setPendingBattle: (launch: PendingBattleLaunch | null) => void;
  login: (payload: LoginPayload) => Promise<UserProfile>;
  register: (payload: RegisterPayload) => Promise<UserProfile>;
  logout: () => Promise<void>;
  refreshProfile: () => Promise<void>;
  updateUserLocal: (user: UserProfile) => void;
}

const SessionContext = createContext<SessionContextValue | null>(null);

export function SessionProvider({
  children,
  initialUser = null,
}: {
  children: React.ReactNode;
  initialUser?: UserProfile | null;
}) {
  const [user, setUser] = useState<UserProfile | null>(initialUser);
  const [accessToken, setAccessToken] = useState<string | null>(
    initialUser ? `mock-jwt-${initialUser.id}` : null,
  );
  const [isHydrated, setIsHydrated] = useState<boolean>(initialUser !== null);
  const [pendingBattle, setPendingBattle] =
    useState<PendingBattleLaunch | null>(null);

  useEffect(() => {
    if (initialUser !== null) return;
    let active = true;

    async function hydrate() {
      try {
        const session = await getAuthService().getCurrentSession();
        if (!active) return;
        if (session) {
          setUser(session.user);
          setAccessToken(session.accessToken);
        }
      } finally {
        if (active) setIsHydrated(true);
      }
    }

    void hydrate();
    return () => {
      active = false;
    };
  }, [initialUser]);

  const login = useCallback(async (payload: LoginPayload) => {
    const session = await getAuthService().login(payload);
    setUser(session.user);
    setAccessToken(session.accessToken);
    return session.user;
  }, []);

  const register = useCallback(async (payload: RegisterPayload) => {
    const session = await getAuthService().register(payload);
    setUser(session.user);
    setAccessToken(session.accessToken);
    return session.user;
  }, []);

  const logout = useCallback(async () => {
    await getAuthService().logout();
    setUser(null);
    setAccessToken(null);
    setPendingBattle(null);
  }, []);

  const refreshProfile = useCallback(async () => {
    if (!user) return;
    try {
      const latest = await getProfileService().getProfile(user.id);
      setUser(latest);
    } catch {
      // Mantém estado atual caso serviço esteja indisponível
    }
  }, [user]);

  const updateUserLocal = useCallback((updated: UserProfile) => {
    setUser(updated);
  }, []);

  const value = useMemo<SessionContextValue>(
    () => ({
      user,
      accessToken,
      isHydrated,
      pendingBattle,
      setPendingBattle,
      login,
      register,
      logout,
      refreshProfile,
      updateUserLocal,
    }),
    [
      user,
      accessToken,
      isHydrated,
      pendingBattle,
      login,
      register,
      logout,
      refreshProfile,
      updateUserLocal,
    ],
  );

  return (
    <SessionContext.Provider value={value}>{children}</SessionContext.Provider>
  );
}

export function useSession(): SessionContextValue {
  const ctx = useContext(SessionContext);
  if (!ctx) {
    throw new Error('useSession deve ser utilizado dentro de SessionProvider.');
  }
  return ctx;
}
