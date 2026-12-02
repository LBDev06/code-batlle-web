'use client';

import React, { Suspense, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { resetPasswordSchema, type ResetPasswordFormValues } from '@/domain';
import { ApiClientError, getAuthService } from '@/services';
import {
  PixelBadge,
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
    <PixelCard variant="default" className="p-6 sm:p-8">
      <div className="mb-6">
        <PixelBadge variant="purple" className="mb-3">
          NOVA SENHA
        </PixelBadge>
        <h1 className="font-pixel text-lg text-[#F1F5F9]">REDEFINIR SENHA</h1>
        <p className="mt-1.5 text-sm text-[#94A3B8]">
          Informe o código de recuperação recebido por e-mail e escolha uma nova
          senha.
        </p>
      </div>

      {successMessage ? (
        <div className="space-y-4" role="status">
          <div className="border-2 border-[#22C55E] bg-[#22C55E]/10 p-4 text-sm text-[#4ADE80]">
            <p className="flex items-center gap-2 font-semibold">
              <PixelIcon name="check" size={16} />
              {successMessage}
            </p>
          </div>
          <Link href="/login">
            <PixelButton variant="emerald" pixelFont fullWidth>
              Ir para o Login
            </PixelButton>
          </Link>
        </div>
      ) : (
        <>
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
    <Suspense fallback={<div className="h-96 bg-[#131722] border-2 border-[#2A3248]" />}>
      <ResetPasswordContent />
    </Suspense>
  );
}
