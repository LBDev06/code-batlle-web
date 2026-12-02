import type { Difficulty, PrivateRoom, RoomPlayer, UserProfile } from '@/types';
import { normalizeRoomCode } from '@/domain';
import { getMockDb } from '@/mocks/users.mock';
import { pickMockOpponent } from '@/mocks/opponent-bot.mock';
import { ApiClientError, getApiMode, httpRequest } from './api-client';

export interface CreateRoomPayload {
  difficulty: Difficulty;
  durationMinutes: number;
}

export interface UpdateRoomConfigPayload {
  difficulty: Difficulty;
  durationMinutes: number;
}

export interface LobbyService {
  createRoom(
    payload: CreateRoomPayload,
    host: UserProfile,
  ): Promise<PrivateRoom>;
  getRoom(code: string): Promise<PrivateRoom>;
  joinRoom(code: string, user: UserProfile): Promise<PrivateRoom>;
  updateRoomConfig(
    code: string,
    payload: UpdateRoomConfigPayload,
    actorId: string,
  ): Promise<PrivateRoom>;
  setPlayerReady(
    code: string,
    userId: string,
    isReady: boolean,
  ): Promise<PrivateRoom>;
  inviteMockGuest(code: string): Promise<PrivateRoom>;
  startRoomBattle(code: string, actorId: string): Promise<{ matchId: string; room: PrivateRoom }>;
}

function generateRoomCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let suffix = '';
  for (let i = 0; i < 4; i++) {
    suffix += chars[Math.floor(Math.random() * chars.length)];
  }
  return `CB-${suffix}`;
}

export class MockLobbyService implements LobbyService {
  async createRoom(
    payload: CreateRoomPayload,
    host: UserProfile,
  ): Promise<PrivateRoom> {
    const db = getMockDb();
    let code = generateRoomCode();
    while (db.rooms[code]) {
      code = generateRoomCode();
    }

    const hostPlayer: RoomPlayer = {
      userId: host.id,
      username: host.username,
      avatarId: host.avatarId,
      avatarUrl: host.avatarUrl ?? null,
      elo: host.elo,
      isHost: true,
      isReady: true,
    };

    const room: PrivateRoom = {
      code,
      inviteUrl: `/room/${code}`,
      hostId: host.id,
      difficulty: payload.difficulty,
      durationMinutes: payload.durationMinutes,
      status: 'WAITING',
      players: [hostPlayer],
      createdAt: new Date().toISOString(),
    };

    db.rooms[code] = room;
    return { ...room, players: room.players.map((p) => ({ ...p })) };
  }

  async getRoom(rawCode: string): Promise<PrivateRoom> {
    const db = getMockDb();
    const code = normalizeRoomCode(rawCode);
    const room = db.rooms[code];

    if (!room) {
      throw new ApiClientError(
        `Sala "${code}" não encontrada. Verifique o código e tente novamente.`,
        'ROOM_NOT_FOUND',
        404,
      );
    }

    return { ...room, players: room.players.map((p) => ({ ...p })) };
  }

  async joinRoom(rawCode: string, user: UserProfile): Promise<PrivateRoom> {
    const db = getMockDb();
    const code = normalizeRoomCode(rawCode);
    const room = db.rooms[code];

    if (!room) {
      throw new ApiClientError(
        `Sala "${code}" não encontrada.`,
        'ROOM_NOT_FOUND',
        404,
      );
    }

    const alreadyJoined = room.players.some((p) => p.userId === user.id);
    if (!alreadyJoined) {
      if (room.players.length >= 2) {
        throw new ApiClientError(
          'Esta sala privada já está lotada (2/2 jogadores).',
          'ROOM_FULL',
          409,
        );
      }

      room.players.push({
        userId: user.id,
        username: user.username,
        avatarId: user.avatarId,
        avatarUrl: user.avatarUrl ?? null,
        elo: user.elo,
        isHost: false,
        isReady: false,
      });
    }

    return { ...room, players: room.players.map((p) => ({ ...p })) };
  }

  async updateRoomConfig(
    rawCode: string,
    payload: UpdateRoomConfigPayload,
    actorId: string,
  ): Promise<PrivateRoom> {
    const db = getMockDb();
    const code = normalizeRoomCode(rawCode);
    const room = db.rooms[code];

    if (!room) {
      throw new ApiClientError('Sala não encontrada.', 'ROOM_NOT_FOUND', 404);
    }

    if (room.hostId !== actorId) {
      throw new ApiClientError(
        'Apenas o criador da sala pode alterar as configurações.',
        'FORBIDDEN',
        403,
      );
    }

    room.difficulty = payload.difficulty;
    room.durationMinutes = payload.durationMinutes;

    return { ...room, players: room.players.map((p) => ({ ...p })) };
  }

  async setPlayerReady(
    rawCode: string,
    userId: string,
    isReady: boolean,
  ): Promise<PrivateRoom> {
    const db = getMockDb();
    const code = normalizeRoomCode(rawCode);
    const room = db.rooms[code];

    if (!room) {
      throw new ApiClientError('Sala não encontrada.', 'ROOM_NOT_FOUND', 404);
    }

    const player = room.players.find((p) => p.userId === userId);
    if (!player) {
      throw new ApiClientError('Jogador não está na sala.', 'NOT_IN_ROOM', 400);
    }

    player.isReady = isReady;
    return { ...room, players: room.players.map((p) => ({ ...p })) };
  }

  async inviteMockGuest(rawCode: string): Promise<PrivateRoom> {
    const db = getMockDb();
    const code = normalizeRoomCode(rawCode);
    const room = db.rooms[code];

    if (!room) {
      throw new ApiClientError('Sala não encontrada.', 'ROOM_NOT_FOUND', 404);
    }

    if (room.players.length < 2) {
      const bot = pickMockOpponent(room.code.charCodeAt(3) || 1);
      room.players.push({
        ...bot,
        isHost: false,
        isReady: true,
      });
    }

    return { ...room, players: room.players.map((p) => ({ ...p })) };
  }

  async startRoomBattle(
    rawCode: string,
    actorId: string,
  ): Promise<{ matchId: string; room: PrivateRoom }> {
    const db = getMockDb();
    const code = normalizeRoomCode(rawCode);
    const room = db.rooms[code];

    if (!room) {
      throw new ApiClientError('Sala não encontrada.', 'ROOM_NOT_FOUND', 404);
    }

    if (room.hostId !== actorId) {
      throw new ApiClientError(
        'Apenas o host pode iniciar a partida.',
        'FORBIDDEN',
        403,
      );
    }

    if (room.players.length < 2) {
      throw new ApiClientError(
        'Aguarde o segundo jogador entrar na sala.',
        'NOT_ENOUGH_PLAYERS',
        400,
      );
    }

    const everyoneReady = room.players.every((p) => p.isReady);
    if (!everyoneReady) {
      throw new ApiClientError(
        'Os dois jogadores precisam estar prontos para iniciar.',
        'PLAYERS_NOT_READY',
        400,
      );
    }

    room.status = 'IN_BATTLE';
    const matchId = `private_${code.toLowerCase().replace('-', '_')}_${Date.now()}`;

    return {
      matchId,
      room: { ...room, players: room.players.map((p) => ({ ...p })) },
    };
  }
}

export class LiveLobbyService implements LobbyService {
  async createRoom(payload: CreateRoomPayload): Promise<PrivateRoom> {
    return httpRequest<PrivateRoom>('/api/rooms', {
      method: 'POST',
      body: payload,
    });
  }

  async getRoom(code: string): Promise<PrivateRoom> {
    return httpRequest<PrivateRoom>(
      `/api/rooms/${encodeURIComponent(normalizeRoomCode(code))}`,
    );
  }

  async joinRoom(code: string): Promise<PrivateRoom> {
    return httpRequest<PrivateRoom>(
      `/api/rooms/${encodeURIComponent(normalizeRoomCode(code))}/join`,
      { method: 'POST' },
    );
  }

  async updateRoomConfig(
    code: string,
    payload: UpdateRoomConfigPayload,
  ): Promise<PrivateRoom> {
    return httpRequest<PrivateRoom>(
      `/api/rooms/${encodeURIComponent(normalizeRoomCode(code))}`,
      { method: 'PATCH', body: payload },
    );
  }

  async setPlayerReady(
    code: string,
    _userId: string,
    isReady: boolean,
  ): Promise<PrivateRoom> {
    return httpRequest<PrivateRoom>(
      `/api/rooms/${encodeURIComponent(normalizeRoomCode(code))}/ready`,
      { method: 'PATCH', body: { isReady } },
    );
  }

  async inviteMockGuest(code: string): Promise<PrivateRoom> {
    return this.getRoom(code);
  }

  async startRoomBattle(
    code: string,
  ): Promise<{ matchId: string; room: PrivateRoom }> {
    return httpRequest<{ matchId: string; room: PrivateRoom }>(
      `/api/rooms/${encodeURIComponent(normalizeRoomCode(code))}/start`,
      { method: 'POST' },
    );
  }
}

let cachedLobbyService: LobbyService | null = null;

export function getLobbyService(): LobbyService {
  if (!cachedLobbyService) {
    cachedLobbyService =
      getApiMode() === 'live' ? new LiveLobbyService() : new MockLobbyService();
  }
  return cachedLobbyService;
}

export function resetLobbyServiceInstance(): void {
  cachedLobbyService = null;
}
