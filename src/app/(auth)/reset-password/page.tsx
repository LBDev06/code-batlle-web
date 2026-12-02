'use client';

import React, { Suspense, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { resetPasswordSchema, type ResetPasswordFormValues } from '@/domain';
import { ApiClientError, getAuthService } from '@/services';
import {
  PixelButton,
  PixelCard,
  PixelIcon,
  PixelInput,
} from '@/components/ui';

function ResetPasswordContent() {
  const searchParams = useSearchParams();
  const initialToken = searchParams?.get('token') ?? '';
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ResetPasswordFormValues>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: {
      token: initialToken,
      newPassword: '',
      confirmPassword: '',
    },
  });

  const onSubmit = async (values: ResetPasswordFormValues) => {
    setServerError(null);
    try {
      const response = await getAuthService().resetPassword({
        token: values.token,
        newPassword: values.newPassword,
      });
      setSuccessMessage(response.message);
    } catch (err) {
      if (err instanceof ApiClientError) {
        setServerError(err.message);
      } else {
        setServerError('Não foi possível redefinir sua senha.');
      }
    }
  };

  return (
    <PixelCard variant="elevated" className="p-7 sm:p-8">
      <div className="mb-6">
        <h1 className="font-display text-2xl font-semibold tracking-tight text-[#F0F2F5]">
          Redefinir senha
        </h1>
        <p className="mt-1.5 text-sm leading-relaxed text-[#98A0AD]">
          Informe o código recebido por e-mail e escolha uma nova senha de
          acesso.
        </p>
      </div>

      {successMessage ? (
        <div className="animate-tab-in space-y-4" role="status">
          <div className="rounded-xl border border-[#2ECC8F]/30 bg-[#2ECC8F]/10 p-4 text-sm text-[#48DCA3]">
            <p className="flex items-center gap-2 font-medium">
              <PixelIcon name="check" size={16} />
              {successMessage}
            </p>
          </div>
          <Link href="/login" className="block">
            <PixelButton variant="emerald" pixelFont fullWidth>
              Ir para o login
            </PixelButton>
          </Link>
        </div>
      ) : (
        <>
          {serverError && (
            <div
              role="alert"
              className="mb-5 flex items-center gap-2.5 rounded-xl border border-[#F05A5A]/30 bg-[#F05A5A]/10 p-3.5 text-xs text-[#FF8585]"
            >
              <PixelIcon name="alert" size={15} />
              <span>{serverError}</span>
            </div>
          )}

          <form
            onSubmit={handleSubmit(onSubmit)}
            noValidate
            className="space-y-4"
          >
            <PixelInput
              label="Código de recuperação"
              placeholder="CB-RESET-2026"
              error={errors.token?.message}
              {...register('token')}
            />

            <PixelInput
              label="Nova senha"
              type="password"
              placeholder="Mínimo 8 caracteres (letras e números)"
              error={errors.newPassword?.message}
              {...register('newPassword')}
            />

            <PixelInput
              label="Confirmar nova senha"
              type="password"
              placeholder="Repita a nova senha"
              error={errors.confirmPassword?.message}
              {...register('confirmPassword')}
            />

            <PixelButton
              type="submit"
              variant="purple"
              pixelFont
              fullWidth
              loading={isSubmitting}
            >
              Confirmar Nova Senha
            </PixelButton>
          </form>
        </>
      )}
    </PixelCard>
  );
}

export default function ResetPasswordPage() {
  return (
    <Suspense
      fallback={
        <div className="h-96 rounded-2xl border border-white/[0.08] bg-[#1A1C20]" />
      }
    >
      <ResetPasswordContent />
    </Suspense>
  );
}
