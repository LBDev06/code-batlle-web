import { describe, expect, it } from 'vitest';
import {
  calculateEloDelta,
  calculateRemainingSeconds,
  calculateWinRate,
  calculateWinStreaksFromHistory,
  createRoomSchema,
  DIFFICULTY_CONFIG,
  evaluateBattleOutcome,
  formatCountdown,
  formatEloDelta,
  getRankTier,
  getRankTierProgress,
  isAlertTimeRemaining,
  isValidRoomCode,
  joinRoomSchema,
  LANGUAGE_REGISTRY,
  loginSchema,
  normalizeRoomCode,
  PROFILE_BIO_MAX_LENGTH,
  PROFILE_PHOTO_MAX_SIZE_BYTES,
  registerSchema,
  resetPasswordSchema,
  SUPPORTED_LANGUAGES,
  updateProfileSchema,
  updateWinStreak,
  validateProfilePhotoFile,
} from './index';

describe('Domain: battle-rules', () => {
  it('declara vitória imediata quando motivo é SOLVED', () => {
    const result = evaluateBattleOutcome(
      {
        userId: 'p1',
        passedTests: 10,
        totalTests: 10,
        submissionsCount: 2,
        bestSubmissionElapsedSeconds: 300,
      },
      {
        userId: 'p2',
        passedTests: 6,
        totalTests: 10,
        submissionsCount: 3,
        bestSubmissionElapsedSeconds: 250,
      },
      'SOLVED',
    );

    expect(result).toEqual({ winnerId: 'p1', reason: 'SOLVED' });
  });

  it('desempata por maior quantidade de testes no TIMEOUT', () => {
    const result = evaluateBattleOutcome(
      {
        userId: 'p1',
        passedTests: 5,
        totalTests: 10,
        submissionsCount: 2,
        bestSubmissionElapsedSeconds: 200,
      },
      {
        userId: 'p2',
        passedTests: 8,
        totalTests: 10,
        submissionsCount: 4,
        bestSubmissionElapsedSeconds: 700,
      },
      'TIMEOUT',
    );

    expect(result.winnerId).toBe('p2');
  });

  it('desempata por menor tempo quando testes aprovados são iguais', () => {
    const result = evaluateBattleOutcome(
      {
        userId: 'p1',
        passedTests: 7,
        totalTests: 10,
        submissionsCount: 3,
        bestSubmissionElapsedSeconds: 410,
      },
      {
        userId: 'p2',
        passedTests: 7,
        totalTests: 10,
        submissionsCount: 2,
        bestSubmissionElapsedSeconds: 520,
      },
      'TIMEOUT',
    );

    expect(result.winnerId).toBe('p1');
  });

  it('retorna empate técnico quando ambos têm 0 testes aprovados no TIMEOUT', () => {
    const result = evaluateBattleOutcome(
      {
        userId: 'p1',
        passedTests: 0,
        totalTests: 10,
        submissionsCount: 1,
        bestSubmissionElapsedSeconds: null,
      },
      {
        userId: 'p2',
        passedTests: 0,
        totalTests: 10,
        submissionsCount: 0,
        bestSubmissionElapsedSeconds: null,
      },
      'TIMEOUT',
    );

    expect(result.winnerId).toBeNull();
  });

  it('respeita vencedor explícito em FORFEIT e WALKOVER', () => {
    const forfeit = evaluateBattleOutcome(
      {
        userId: 'p1',
        passedTests: 9,
        totalTests: 10,
        submissionsCount: 1,
        bestSubmissionElapsedSeconds: 100,
      },
      {
        userId: 'p2',
        passedTests: 0,
        totalTests: 10,
        submissionsCount: 0,
        bestSubmissionElapsedSeconds: null,
      },
      'FORFEIT',
      'p2',
    );

    expect(forfeit).toEqual({ winnerId: 'p2', reason: 'FORFEIT' });
  });

  it('calcula tempo restante, formata MM:SS e identifica alerta dos últimos 60s', () => {
    const now = Date.parse('2026-06-01T12:00:00.000Z');
    const endsIn45s = '2026-06-01T12:00:45.000Z';
    const endsIn125s = '2026-06-01T12:02:05.000Z';

    expect(calculateRemainingSeconds(endsIn45s, now)).toBe(45);
    expect(formatCountdown(45)).toBe('00:45');
    expect(formatCountdown(125)).toBe('02:05');
    expect(isAlertTimeRemaining(60)).toBe(true);
    expect(isAlertTimeRemaining(61)).toBe(false);
    expect(isAlertTimeRemaining(0)).toBe(false);
    expect(calculateRemainingSeconds(endsIn125s, now)).toBe(125);
  });

  it('normaliza e valida códigos de sala e URLs de convite', () => {
    expect(normalizeRoomCode('cb7k9p')).toBe('CB-7K9P');
    expect(normalizeRoomCode('https://codebattle.dev/room/cb-9x2a')).toBe(
      'CB-9X2A',
    );
    expect(isValidRoomCode('CB-7K9P')).toBe(true);
    expect(isValidRoomCode('invalid')).toBe(false);
  });
});

describe('Domain: ELO, dificuldades e linguagens', () => {
  it('configura tempos padrão das dificuldades ranqueadas (15m / 25m / 40m)', () => {
    expect(DIFFICULTY_CONFIG.EASY.rankedDurationMinutes).toBe(15);
    expect(DIFFICULTY_CONFIG.MEDIUM.rankedDurationMinutes).toBe(25);
    expect(DIFFICULTY_CONFIG.HARD.rankedDurationMinutes).toBe(40);
  });

  it('calcula ELO em partidas ranqueadas e retorna 0 em partidas privadas', () => {
    expect(calculateEloDelta(1200, 1200, 'WIN', 'RANKED')).toBe(16);
    expect(calculateEloDelta(1200, 1200, 'LOSS', 'RANKED')).toBe(-16);
    expect(calculateEloDelta(1200, 1400, 'WIN', 'RANKED')).toBeGreaterThan(16);
    expect(calculateEloDelta(1200, 1200, 'WIN', 'PRIVATE')).toBe(0);
    expect(formatEloDelta(18)).toBe('+18');
    expect(formatEloDelta(-12)).toBe('-12');
    expect(formatEloDelta(0)).toBe('0');
  });

  it('classifica faixas de rank e calcula taxa de vitória', () => {
    expect(getRankTier(2100).label).toBe('Mestre Pixel');
    expect(getRankTier(1550).label).toBe('Platina');
    expect(getRankTier(950).label).toBe('Bronze');
    expect(calculateWinRate(7, 3, 0)).toBe(70);
    expect(calculateWinRate(0, 0, 0)).toBe(0);
  });

  it('expõe registro extensível com JS, TS e Python no MVP', () => {
    expect(SUPPORTED_LANGUAGES.map((l) => l.id)).toEqual([
      'javascript',
      'typescript',
      'python',
    ]);
    expect(LANGUAGE_REGISTRY.typescript.monacoLanguage).toBe('typescript');
  });
});

describe('Domain: Schemas Zod', () => {
  it('valida cadastro exigindo username, email, senha forte e confirmação igual', () => {
    const valid = registerSchema.safeParse({
      username: 'pixel_dev',
      email: 'dev@example.com',
      password: 'Password123',
      confirmPassword: 'Password123',
    });
    expect(valid.success).toBe(true);

    const mismatch = registerSchema.safeParse({
      username: 'pixel_dev',
      email: 'dev@example.com',
      password: 'Password123',
      confirmPassword: 'OtherPassword123',
    });
    expect(mismatch.success).toBe(false);
  });

  it('aceita login via username ou email', () => {
    expect(
      loginSchema.safeParse({ identifier: 'pixel_dev', password: 'abc' })
        .success,
    ).toBe(true);
    expect(
      loginSchema.safeParse({ identifier: 'dev@example.com', password: 'abc' })
        .success,
    ).toBe(true);
  });

  it('valida reset de senha e formulários de sala privada', () => {
    expect(
      resetPasswordSchema.safeParse({
        token: 'CB-RESET-99',
        newPassword: 'NewPassword1',
        confirmPassword: 'NewPassword1',
      }).success,
    ).toBe(true);

    expect(
      createRoomSchema.safeParse({ difficulty: 'MEDIUM', durationMinutes: 30 })
        .success,
    ).toBe(true);
    expect(
      createRoomSchema.safeParse({ difficulty: 'MEDIUM', durationMinutes: 2 })
        .success,
    ).toBe(false);

    expect(joinRoomSchema.safeParse({ code: 'CB-7K9P' }).success).toBe(true);
    expect(joinRoomSchema.safeParse({ code: '123' }).success).toBe(false);
  });

  it('calcula progresso de faixa ELO e sequências de vitórias (atual e recorde)', () => {
    const goldProgress = getRankTierProgress(1400);
    expect(goldProgress.currentTier.id).toBe('gold');
    expect(goldProgress.nextTier?.id).toBe('platinum');
    expect(goldProgress.progressPercent).toBe(50);
    expect(goldProgress.eloToNextTier).toBe(100);

    const masterProgress = getRankTierProgress(2200);
    expect(masterProgress.nextTier).toBeNull();
    expect(masterProgress.progressPercent).toBe(100);
    expect(masterProgress.eloToNextTier).toBe(0);

    expect(updateWinStreak(3, 5, 'WIN')).toEqual({
      currentWinStreak: 4,
      bestWinStreak: 5,
    });
    expect(updateWinStreak(5, 5, 'WIN')).toEqual({
      currentWinStreak: 6,
      bestWinStreak: 6,
    });
    expect(updateWinStreak(4, 6, 'LOSS')).toEqual({
      currentWinStreak: 0,
      bestWinStreak: 6,
    });
    expect(updateWinStreak(2, 6, 'DRAW')).toEqual({
      currentWinStreak: 0,
      bestWinStreak: 6,
    });

    expect(
      calculateWinStreaksFromHistory([
        'WIN',
        'WIN',
        'LOSS',
        'WIN',
        'WIN',
        'WIN',
        'WIN',
      ]),
    ).toEqual({
      currentWinStreak: 2,
      bestWinStreak: 4,
    });
  });

  it('valida campos estendidos de perfil (bio, linguagem, github) e upload de foto', () => {
    expect(
      updateProfileSchema.safeParse({
        username: 'pixel_dev',
        email: 'dev@codebattle.dev',
        avatarId: 'cyber-knight',
        bio: 'Focado em grafos e programação dinâmica.',
        favoriteLanguage: 'typescript',
        location: 'São Paulo, BR',
        githubUsername: 'pixel-dev',
      }).success,
    ).toBe(true);

    expect(
      updateProfileSchema.safeParse({
        username: 'pixel_dev',
        email: 'dev@codebattle.dev',
        avatarId: 'cyber-knight',
        bio: 'a'.repeat(PROFILE_BIO_MAX_LENGTH + 1),
      }).success,
    ).toBe(false);

    expect(
      updateProfileSchema.safeParse({
        username: 'pixel_dev',
        email: 'dev@codebattle.dev',
        avatarId: 'cyber-knight',
        githubUsername: '-invalido-',
      }).success,
    ).toBe(false);

    expect(
      validateProfilePhotoFile({ type: 'image/png', size: 120_000 }),
    ).toEqual({ valid: true });

    const badType = validateProfilePhotoFile({
      type: 'application/pdf',
      size: 50_000,
    });
    expect(badType.valid).toBe(false);

    const tooLarge = validateProfilePhotoFile({
      type: 'image/jpeg',
      size: PROFILE_PHOTO_MAX_SIZE_BYTES + 1,
    });
    expect(tooLarge.valid).toBe(false);
  });
});
