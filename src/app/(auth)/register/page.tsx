'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { registerSchema, type RegisterFormValues } from '@/domain';
import { ApiClientError } from '@/services';
import { useSession } from '@/stores/session-store';
import {
  PixelBadge,
  PixelButton,
  PixelCard,
  PixelIcon,
  PixelInput,
} from '@/components/ui';

export default function RegisterPage() {
  const router = useRouter();
  const { register: registerAccount } = useSession();
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      username: '',
      email: '',
      password: '',
      confirmPassword: '',
    },
  });

  const onSubmit = async (values: RegisterFormValues) => {
    setServerError(null);
    try {
      await registerAccount({
        username: values.username,
        email: values.email,
        password: values.password,
      });
      router.push('/lobby');
    } catch (err) {
      if (err instanceof ApiClientError) {
        if (err.fieldErrors) {
          for (const [field, message] of Object.entries(err.fieldErrors)) {
            if (field === 'username' || field === 'email' || field === 'password') {
              setError(field, { message });
            }
          }
        }
        setServerError(err.message);
      } else {
        setServerError('Não foi possível criar sua conta. Tente novamente.');
      }
    }
  };

  return (
    <PixelCard variant="default" className="p-6 sm:p-8">
      <div className="mb-6">
        <PixelBadge variant="emerald" className="mb-3">
          NOVO DESAFIANTE
        </PixelBadge>
        <h1 className="font-pixel text-xl text-[#F1F5F9]">CRIAR CONTA</h1>
        <p className="mt-1.5 text-sm text-[#94A3B8]">
          Escolha um username único e comece com 1200 ELO no ranking global.
        </p>
      </div>

      {serverError && (
        <div
          role="alert"
          className="mb-4 flex items-center gap-2 border-2 border-[#EF4444] bg-[#EF4444]/10 p-3 text-xs text-[#F87171]"
        >
          <PixelIcon name="alert" size={14} />
          <span>{serverError}</span>
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
        <PixelInput
          label="Username único"
          placeholder="ex: algo_knight"
          helperText="3 a 20 caracteres (letras, números e _)."
          autoComplete="username"
          error={errors.username?.message}
          {...register('username')}
        />

        <PixelInput
          label="E-mail de recuperação"
          type="email"
          placeholder="voce@exemplo.com"
          helperText="Usado para login alternativo e recuperação de senha."
          autoComplete="email"
          error={errors.email?.message}
          {...register('email')}
        />

        <PixelInput
          label="Senha"
          type="password"
          placeholder="Mínimo 8 caracteres (letras e números)"
          autoComplete="new-password"
          error={errors.password?.message}
          {...register('password')}
        />

        <PixelInput
          label="Confirmar senha"
          type="password"
          placeholder="Repita sua senha"
          autoComplete="new-password"
          error={errors.confirmPassword?.message}
          {...register('confirmPassword')}
        />

        <PixelButton
          type="submit"
          variant="emerald"
          pixelFont
          fullWidth
          loading={isSubmitting}
        >
          Criar Conta e Jogar
        </PixelButton>
      </form>

      <p className="mt-5 text-center text-xs text-[#94A3B8]">
        Já possui conta?{' '}
        <Link
          href="/login"
          className="font-semibold text-[#38BDF8] hover:underline"
        >
          Fazer login
        </Link>
      </p>
    </PixelCard>
  );
}
