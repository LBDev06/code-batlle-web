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
    <PixelCard variant="elevated" className="p-7 sm:p-8">
      <div className="mb-6">
        <h1 className="font-display text-2xl font-semibold tracking-tight text-[#F0F2F5]">
          Entrar
        </h1>
        <p className="mt-1.5 text-sm leading-relaxed text-[#98A0AD]">
          Use seu username ou e-mail para acessar suas partidas e seu ranking.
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

        <div className="flex items-center justify-end pt-0.5">
          <Link
            href="/forgot-password"
            className="text-xs font-medium text-[#7CA3FF] transition-colors hover:text-[#A3BFFF]"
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

      <div className="mt-6 border-t border-white/[0.07] pt-5">
        <div className="flex items-center justify-between gap-3 rounded-xl border border-white/[0.07] bg-[#131416] p-3.5">
          <div className="text-xs text-[#98A0AD]">
            <p className="font-medium text-[#F0F2F5]">Conta demo (mock)</p>
            <p className="mt-0.5 font-mono text-[11px] text-[#666F7D]">
              pixel_dev / Battle123
            </p>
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

      <p className="mt-6 text-center text-xs text-[#98A0AD]">
        Ainda não tem conta?{' '}
        <Link
          href="/register"
          className="font-medium text-[#48DCA3] transition-colors hover:text-[#74E8BC]"
        >
          Criar conta gratuita
        </Link>
      </p>
    </PixelCard>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="h-96 rounded-2xl border border-white/[0.08] bg-[#1A1C20]" />
      }
    >
      <LoginFormContent />
    </Suspense>
  );
}
