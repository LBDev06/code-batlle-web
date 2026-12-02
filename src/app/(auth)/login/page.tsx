'use client';

import React, { Suspense, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { loginSchema, type LoginFormValues } from '@/domain';
import { ApiClientError } from '@/services';
import { useSession } from '@/stores/session-store';
import {
  PixelBadge,
  PixelButton,
  PixelCard,
  PixelIcon,
  PixelInput,
} from '@/components/ui';

function LoginFormContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { login } = useSession();
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      identifier: '',
      password: '',
    },
  });

  const onSubmit = async (values: LoginFormValues) => {
    setServerError(null);
    try {
      await login({
        identifier: values.identifier,
        password: values.password,
      });
      const redirect = searchParams?.get('redirect');
      router.push(redirect && redirect.startsWith('/') ? redirect : '/lobby');
    } catch (err) {
      if (err instanceof ApiClientError) {
        setServerError(err.message);
      } else {
        setServerError('Não foi possível realizar o login. Tente novamente.');
      }
    }
  };

  const fillDemoAccount = () => {
    setValue('identifier', 'pixel_dev', { shouldValidate: true });
    setValue('password', 'Battle123', { shouldValidate: true });
  };

  return (
    <PixelCard variant="default" className="p-6 sm:p-8">
      <div className="mb-6">
        <PixelBadge variant="cyan" className="mb-3">
          ACESSO À ARENA
        </PixelBadge>
        <h1 className="font-pixel text-xl text-[#F1F5F9]">ENTRAR</h1>
        <p className="mt-1.5 text-sm text-[#94A3B8]">
          Entre com seu username ou e-mail para disputar partidas 1v1.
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
          label="Username ou E-mail"
          placeholder="pixel_dev ou dev@codebattle.dev"
          autoComplete="username"
          error={errors.identifier?.message}
          {...register('identifier')}
        />

        <PixelInput
          label="Senha"
          type="password"
          placeholder="••••••••"
          autoComplete="current-password"
          error={errors.password?.message}
          {...register('password')}
        />

        <div className="flex items-center justify-end">
          <Link
            href="/forgot-password"
            className="text-xs font-medium text-[#38BDF8] hover:underline"
          >
            Esqueci minha senha
          </Link>
        </div>

        <PixelButton
          type="submit"
          variant="primary"
          pixelFont
          fullWidth
          loading={isSubmitting}
        >
          Entrar na Arena
        </PixelButton>
      </form>

      <div className="mt-5 border-t border-[#2A3248] pt-4">
        <div className="flex items-center justify-between gap-2 bg-[#0B0D14] border border-[#2A3248] p-3">
          <div className="text-xs text-[#94A3B8]">
            <p className="font-semibold text-[#F1F5F9]">Conta demo (mock)</p>
            <p className="font-mono text-[11px]">pixel_dev / Battle123</p>
          </div>
          <PixelButton
            type="button"
            variant="secondary"
            size="sm"
            onClick={fillDemoAccount}
          >
            Preencher
          </PixelButton>
        </div>
      </div>

      <p className="mt-5 text-center text-xs text-[#94A3B8]">
        Ainda não tem conta?{' '}
        <Link
          href="/register"
          className="font-semibold text-[#4ADE80] hover:underline"
        >
          Criar conta gratuita
        </Link>
      </p>
    </PixelCard>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="h-96 bg-[#131722] border-2 border-[#2A3248]" />}>
      <LoginFormContent />
    </Suspense>
  );
}
