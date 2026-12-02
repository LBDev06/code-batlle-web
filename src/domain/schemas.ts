import { z } from 'zod';
import {
  PRIVATE_ROOM_MAX_MINUTES,
  PRIVATE_ROOM_MIN_MINUTES,
  PROFILE_BIO_MAX_LENGTH,
  PROFILE_GITHUB_MAX_LENGTH,
  PROFILE_LOCATION_MAX_LENGTH,
  PROFILE_PHOTO_ACCEPTED_TYPES,
  PROFILE_PHOTO_MAX_SIZE_BYTES,
} from './constants';
import { isValidRoomCode } from './battle-rules';

const usernameSchema = z
  .string()
  .trim()
  .min(3, 'O username deve ter pelo menos 3 caracteres.')
  .max(20, 'O username deve ter no máximo 20 caracteres.')
  .regex(
    /^[a-zA-Z0-9_]+$/,
    'Use apenas letras, números e underscore (_) no username.',
  );

const emailSchema = z
  .string()
  .trim()
  .min(1, 'Informe um e-mail válido.')
  .email('Formato de e-mail inválido.');

const passwordSchema = z
  .string()
  .min(8, 'A senha deve ter pelo menos 8 caracteres.')
  .max(64, 'A senha deve ter no máximo 64 caracteres.')
  .regex(/[A-Za-z]/, 'A senha deve conter pelo menos uma letra.')
  .regex(/[0-9]/, 'A senha deve conter pelo menos um número.');

export const registerSchema = z
  .object({
    username: usernameSchema,
    email: emailSchema,
    password: passwordSchema,
    confirmPassword: z.string().min(1, 'Confirme sua senha.'),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'As senhas não conferem.',
    path: ['confirmPassword'],
  });

export type RegisterFormValues = z.infer<typeof registerSchema>;

export const loginSchema = z.object({
  identifier: z
    .string()
    .trim()
    .min(3, 'Informe seu username ou e-mail.'),
  password: z.string().min(1, 'Informe sua senha.'),
});

export type LoginFormValues = z.infer<typeof loginSchema>;

export const forgotPasswordSchema = z.object({
  email: emailSchema,
});

export type ForgotPasswordFormValues = z.infer<typeof forgotPasswordSchema>;

export const resetPasswordSchema = z
  .object({
    token: z.string().trim().min(4, 'Informe o código de recuperação.'),
    newPassword: passwordSchema,
    confirmPassword: z.string().min(1, 'Confirme a nova senha.'),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: 'As senhas não conferem.',
    path: ['confirmPassword'],
  });

export type ResetPasswordFormValues = z.infer<typeof resetPasswordSchema>;

export const updateProfileSchema = z.object({
  username: usernameSchema,
  email: emailSchema,
  avatarId: z.enum([
    'cyber-knight',
    'neon-mage',
    'pixel-ghost',
    'retro-crown',
    'arcade-bot',
    'bit-ninja',
  ]),
  bio: z
    .string()
    .trim()
    .max(
      PROFILE_BIO_MAX_LENGTH,
      `A bio deve ter no máximo ${PROFILE_BIO_MAX_LENGTH} caracteres.`,
    )
    .optional(),
  favoriteLanguage: z
    .enum(['javascript', 'typescript', 'python', ''])
    .optional(),
  location: z
    .string()
    .trim()
    .max(
      PROFILE_LOCATION_MAX_LENGTH,
      `A localização deve ter no máximo ${PROFILE_LOCATION_MAX_LENGTH} caracteres.`,
    )
    .optional(),
  githubUsername: z
    .string()
    .trim()
    .max(
      PROFILE_GITHUB_MAX_LENGTH,
      `O usuário do GitHub deve ter no máximo ${PROFILE_GITHUB_MAX_LENGTH} caracteres.`,
    )
    .refine(
      (value) =>
        value === '' || /^[a-zA-Z0-9](?:[a-zA-Z0-9-]*[a-zA-Z0-9])?$/.test(value),
      'Informe um usuário do GitHub válido (letras, números e hífens).',
    )
    .optional(),
});

export type UpdateProfileFormValues = z.infer<typeof updateProfileSchema>;

export type ProfilePhotoValidationResult =
  | { valid: true }
  | { valid: false; error: string };

export function validateProfilePhotoFile(file: {
  type: string;
  size: number;
}): ProfilePhotoValidationResult {
  const accepted = PROFILE_PHOTO_ACCEPTED_TYPES as readonly string[];
  if (!accepted.includes(file.type)) {
    return {
      valid: false,
      error: 'Formato não suportado. Envie uma imagem PNG, JPG, WebP ou GIF.',
    };
  }

  if (file.size <= 0) {
    return {
      valid: false,
      error: 'O arquivo selecionado está vazio.',
    };
  }

  if (file.size > PROFILE_PHOTO_MAX_SIZE_BYTES) {
    return {
      valid: false,
      error: 'A imagem deve ter no máximo 2 MB.',
    };
  }

  return { valid: true };
}

export const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, 'Informe sua senha atual.'),
    newPassword: passwordSchema,
    confirmPassword: z.string().min(1, 'Confirme a nova senha.'),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: 'As senhas não conferem.',
    path: ['confirmPassword'],
  });

export type ChangePasswordFormValues = z.infer<typeof changePasswordSchema>;

export const createRoomSchema = z.object({
  difficulty: z.enum(['EASY', 'MEDIUM', 'HARD']),
  durationMinutes: z.coerce
    .number()
    .int('Informe um número inteiro de minutos.')
    .min(
      PRIVATE_ROOM_MIN_MINUTES,
      `A duração mínima é ${PRIVATE_ROOM_MIN_MINUTES} minutos.`,
    )
    .max(
      PRIVATE_ROOM_MAX_MINUTES,
      `A duração máxima é ${PRIVATE_ROOM_MAX_MINUTES} minutos.`,
    ),
});

export type CreateRoomFormValues = z.infer<typeof createRoomSchema>;

export const joinRoomSchema = z.object({
  code: z
    .string()
    .trim()
    .min(1, 'Informe o código ou link da sala.')
    .refine((value) => isValidRoomCode(value), {
      message: 'Código de sala inválido. Use o formato CB-7K9P.',
    }),
});

export type JoinRoomFormValues = z.infer<typeof joinRoomSchema>;
