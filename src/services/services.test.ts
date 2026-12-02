import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { resetMockDatabase } from '@/mocks/users.mock';
import { MOCK_PROBLEMS } from '@/mocks/problems.mock';
import {
  MockAuthService,
  MockBattleSocketClient,
  MockLobbyService,
  MockProfileService,
} from './index';

describe('Services Layer (Mock Implementations)', () => {
  beforeEach(() => {
    resetMockDatabase();
    window.localStorage.clear();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  describe('MockAuthService', () => {
    it('cadastra novo usuário, impede duplicidade e permite login por username ou email', async () => {
      const auth = new MockAuthService();

      const registered = await auth.register({
        username: 'nova_coder',
        email: 'nova@codebattle.dev',
        password: 'Password123',
      });

      expect(registered.user.username).toBe('nova_coder');
      expect(registered.user.elo).toBe(1200);

      await expect(
        auth.register({
          username: 'NOVA_CODER',
          email: 'outro@codebattle.dev',
          password: 'Password123',
        }),
      ).rejects.toThrow('já está em uso');

      await auth.logout();
      expect(await auth.getCurrentSession()).toBeNull();

      const byEmail = await auth.login({
        identifier: 'nova@codebattle.dev',
        password: 'Password123',
      });
      expect(byEmail.user.username).toBe('nova_coder');

      const byUsername = await auth.login({
        identifier: 'nova_coder',
        password: 'Password123',
      });
      expect(byUsername.user.email).toBe('nova@codebattle.dev');
    });

    it('executa fluxo de recuperação e redefinição de senha', async () => {
      const auth = new MockAuthService();

      const forgot = await auth.forgotPassword('dev@codebattle.dev');
      expect(forgot.mockResetToken).toBe('CB-RESET-2026');

      await auth.resetPassword({
        token: 'CB-RESET-2026',
        newPassword: 'NewPassword99',
      });

      const logged = await auth.login({
        identifier: 'pixel_dev',
        password: 'NewPassword99',
      });
      expect(logged.user.username).toBe('pixel_dev');
    });
  });

  describe('MockLobbyService & MockProfileService', () => {
    it('cria sala privada, ajusta config pelo host, adiciona convidado e inicia batalha', async () => {
      const auth = new MockAuthService();
      const lobby = new MockLobbyService();

      const { user } = await auth.login({
        identifier: 'pixel_dev',
        password: 'Battle123',
      });

      const room = await lobby.createRoom(
        { difficulty: 'EASY', durationMinutes: 20 },
        user,
      );
      expect(room.code).toMatch(/^CB-[A-Z0-9]{4}$/);

      const updated = await lobby.updateRoomConfig(
        room.code,
        { difficulty: 'HARD', durationMinutes: 45 },
        user.id,
      );
      expect(updated.difficulty).toBe('HARD');
      expect(updated.durationMinutes).toBe(45);

      const withGuest = await lobby.inviteMockGuest(room.code);
      expect(withGuest.players).toHaveLength(2);

      const started = await lobby.startRoomBattle(room.code, user.id);
      expect(started.matchId).toContain('private_');
      expect(started.room.status).toBe('IN_BATTLE');
    });

    it('retorna leaderboard paginado com posição do usuário atual', async () => {
      const profile = new MockProfileService();

      const page1 = await profile.getLeaderboard(1, 10, 'usr_top13');
      expect(page1.items).toHaveLength(10);
      expect(page1.totalPages).toBeGreaterThanOrEqual(3);
      expect(page1.currentUserEntry?.username).toBe('pixel_dev');
      expect(page1.currentUserEntry?.rank).toBe(13);
      expect(page1.currentUserEntry?.bestWinStreak).toBe(7);
    });

    it('permite enviar e remover foto de perfil, editar bio e atualizar sequências de vitórias', async () => {
      const profile = new MockProfileService();

      const updated = await profile.updateProfile('usr_top13', {
        username: 'pixel_dev',
        email: 'dev@codebattle.dev',
        avatarId: 'neon-mage',
        bio: 'Competidor focado em TypeScript e estruturas de dados.',
        favoriteLanguage: 'python',
        location: 'Curitiba, BR',
        githubUsername: 'pixel-coder',
      });

      expect(updated.bio).toBe(
        'Competidor focado em TypeScript e estruturas de dados.',
      );
      expect(updated.favoriteLanguage).toBe('python');
      expect(updated.location).toBe('Curitiba, BR');
      expect(updated.githubUsername).toBe('pixel-coder');

      // Rejeita formato inválido
      const invalidFile = new File(['texto'], 'doc.txt', {
        type: 'text/plain',
      });
      await expect(
        profile.uploadAvatar('usr_top13', invalidFile),
      ).rejects.toThrow('Formato não suportado');

      // Aceita imagem válida e gera data URL
      const pngFile = new File([new Uint8Array([137, 80, 78, 71])], 'me.png', {
        type: 'image/png',
      });
      const withPhoto = await profile.uploadAvatar('usr_top13', pngFile);
      expect(withPhoto.avatarUrl).toMatch(/^data:image\/png;base64,/);

      // Remove foto e volta para null
      const withoutPhoto = await profile.removeAvatar('usr_top13');
      expect(withoutPhoto.avatarUrl).toBeNull();

      // Registra vitórias consecutivas e derrota para validar bestWinStreak
      const baseProblem = MOCK_PROBLEMS[0]!;
      for (let i = 1; i <= 5; i += 1) {
        await profile.recordCompletedMatch({
          id: `match_streak_win_${i}`,
          mode: 'RANKED',
          difficulty: 'EASY',
          reason: 'SOLVED',
          winnerId: 'usr_top13',
          startedAt: '2026-06-02T12:00:00.000Z',
          finishedAt: '2026-06-02T12:05:00.000Z',
          durationLimitSeconds: 900,
          problem: baseProblem,
          players: [
            {
              userId: 'usr_top13',
              username: 'pixel_dev',
              avatarId: 'neon-mage',
              eloBefore: 1440,
              eloDelta: 15,
              passedTests: 6,
              totalTests: 6,
              submissionsCount: 1,
              bestSubmissionElapsedSeconds: 200,
              finalLanguage: 'typescript',
              finalCode: baseProblem.referenceSolutions.typescript,
            },
            {
              userId: 'usr_top14',
              username: 'tree_walker',
              avatarId: 'neon-mage',
              eloBefore: 1400,
              eloDelta: -15,
              passedTests: 3,
              totalTests: 6,
              submissionsCount: 2,
              bestSubmissionElapsedSeconds: 240,
              finalLanguage: 'python',
              finalCode: baseProblem.starterCode.python,
            },
          ],
        });
      }

      const afterStreak = await profile.getProfile('usr_top13');
      expect(afterStreak.stats.currentWinStreak).toBe(8);
      expect(afterStreak.stats.bestWinStreak).toBe(8);

      // Uma derrota zera a sequência atual mas preserva a melhor sequência
      await profile.recordCompletedMatch({
        id: 'match_streak_loss',
        mode: 'RANKED',
        difficulty: 'EASY',
        reason: 'FORFEIT',
        winnerId: 'usr_top14',
        startedAt: '2026-06-02T13:00:00.000Z',
        finishedAt: '2026-06-02T13:03:00.000Z',
        durationLimitSeconds: 900,
        problem: baseProblem,
        players: [
          {
            userId: 'usr_top13',
            username: 'pixel_dev',
            avatarId: 'neon-mage',
            eloBefore: 1515,
            eloDelta: -18,
            passedTests: 1,
            totalTests: 6,
            submissionsCount: 1,
            bestSubmissionElapsedSeconds: 100,
            finalLanguage: 'typescript',
            finalCode: baseProblem.starterCode.typescript,
          },
          {
            userId: 'usr_top14',
            username: 'tree_walker',
            avatarId: 'neon-mage',
            eloBefore: 1400,
            eloDelta: 18,
            passedTests: 6,
            totalTests: 6,
            submissionsCount: 1,
            bestSubmissionElapsedSeconds: 120,
            finalLanguage: 'python',
            finalCode: baseProblem.referenceSolutions.python,
          },
        ],
      });

      const afterLoss = await profile.getProfile('usr_top13');
      expect(afterLoss.stats.currentWinStreak).toBe(0);
      expect(afterLoss.stats.bestWinStreak).toBe(8);
    });
  });

  describe('MockBattleSocketClient', () => {
    it('emite battle:started, avalia run/submit e encerra partida com 100% dos testes', async () => {
      vi.useFakeTimers();

      const socket = new MockBattleSocketClient({
        botTickMs: 5000,
        queueDelayMs: 500,
      });

      const startedSpy = vi.fn();
      const runSpy = vi.fn();
      const submitSpy = vi.fn();
      const finishedSpy = vi.fn();

      socket.on('battle:started', startedSpy);
      socket.on('battle:run_result', runSpy);
      socket.on('battle:submit_result', submitSpy);
      socket.on('battle:finished', finishedSpy);

      const currentUser = {
        userId: 'usr_top13',
        username: 'pixel_dev',
        avatarId: 'cyber-knight' as const,
        elo: 1440,
      };

      socket.startBattle({
        matchId: 'match_unit_01',
        mode: 'RANKED',
        difficulty: 'EASY',
        durationMinutes: 15,
        currentUser,
        problemSeed: 0,
      });

      expect(startedSpy).toHaveBeenCalledTimes(1);
      const startedPayload = startedSpy.mock.calls[0]?.[0];
      expect(startedPayload.problem.id).toBe(MOCK_PROBLEMS[0]!.id);

      // Roda solução de referência nos testes públicos
      const solution = MOCK_PROBLEMS[0]!.referenceSolutions.javascript;
      socket.runCode('match_unit_01', 'javascript', solution);
      expect(runSpy).toHaveBeenCalledWith(
        expect.objectContaining({ status: 'PASSED' }),
      );

      // Submete suíte completa e vence imediatamente
      socket.submitCode('match_unit_01', 'javascript', solution);
      expect(submitSpy).toHaveBeenCalledWith(
        expect.objectContaining({
          status: 'ACCEPTED',
          passedTests: MOCK_PROBLEMS[0]!.testCases.length,
        }),
      );
      expect(finishedSpy).toHaveBeenCalledWith(
        expect.objectContaining({
          reason: 'SOLVED',
          winnerId: 'usr_top13',
        }),
      );

      socket.disconnect();
    });

    it('executa contagem regressiva de 60s em desconexão simulada e declara W.O.', () => {
      vi.useFakeTimers();

      const socket = new MockBattleSocketClient({ botTickMs: 10000 });
      const reconnectSpy = vi.fn();
      const finishedSpy = vi.fn();

      socket.on('battle:reconnect_countdown', reconnectSpy);
      socket.on('battle:finished', finishedSpy);

      socket.startBattle({
        matchId: 'match_wo_01',
        mode: 'RANKED',
        difficulty: 'EASY',
        durationMinutes: 15,
        currentUser: {
          userId: 'usr_top13',
          username: 'pixel_dev',
          avatarId: 'cyber-knight',
          elo: 1440,
        },
        opponent: {
          userId: 'usr_top06',
          username: 'byte_ninja',
          avatarId: 'pixel-ghost',
          elo: 1810,
        },
      });

      socket.simulateDisconnect('usr_top06', 60);
      expect(reconnectSpy).toHaveBeenCalledWith({
        disconnectedUserId: 'usr_top06',
        remainingSeconds: 60,
      });

      vi.advanceTimersByTime(60_000);

      expect(finishedSpy).toHaveBeenCalledWith(
        expect.objectContaining({
          reason: 'WALKOVER',
          winnerId: 'usr_top13',
        }),
      );

      socket.disconnect();
    });
  });
});
