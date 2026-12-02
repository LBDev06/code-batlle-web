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
            if (
              field === 'username' ||
              field === 'email' ||
              field === 'password'
            ) {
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
    <PixelCard variant="elevated" className="p-7 sm:p-8">
      <div className="mb-6">
        <h1 className="font-display text-2xl font-semibold tracking-tight text-[#F0F2F5]">
          Criar conta
        </h1>
        <p className="mt-1.5 text-sm leading-relaxed text-[#98A0AD]">
          Escolha um username único e comece com 1200 ELO no ranking global.
        </p>
      </div>

      {serverError && (
        <div
          role="alert"
          className="mb-5 flex items-center gap-2.5 rounded-xl border border-[#F05A5A]/30 bg-[#F05A5A]/10 p-3.5 text-xs text-[#FF8585]"
        >
          <PixelIcon name="alert" size={15} />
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

      <p className="mt-6 text-center text-xs text-[#98A0AD]">
        Já possui conta?{' '}
        <Link
          href="/login"
          className="font-medium text-[#7CA3FF] transition-colors hover:text-[#A3BFFF]"
        >
          Fazer login
        </Link>
      </p>
    </PixelCard>
  );
}
