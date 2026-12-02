'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { forgotPasswordSchema, type ForgotPasswordFormValues } from '@/domain';
import { getAuthService } from '@/services';
import {
  PixelBadge,
  PixelButton,
  PixelCard,
  PixelIcon,
  PixelInput,
} from '@/components/ui';

export default function ForgotPasswordPage() {
  const [feedback, setFeedback] = useState<{
    message: string;
    mockResetToken?: string;
  } | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ForgotPasswordFormValues>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: { email: '' },
  });

  const onSubmit = async (values: ForgotPasswordFormValues) => {
    const response = await getAuthService().forgotPassword(values.email);
    setFeedback(response);
  };

  return (
    <PixelCard variant="default" className="p-6 sm:p-8">
      <div className="mb-6">
        <PixelBadge variant="amber" className="mb-3">
          RECUPERAÇÃO
        </PixelBadge>
        <h1 className="font-pixel text-lg text-[#F1F5F9]">
          ESQUECI MINHA SENHA
        </h1>
        <p className="mt-1.5 text-sm text-[#94A3B8]">
          Informe seu e-mail de recuperação cadastrado para receber o código de
          redefinição.
        </p>
      </div>

      {feedback ? (
        <div className="space-y-4" role="status">
          <div className="border-2 border-[#22C55E] bg-[#22C55E]/10 p-4 text-sm text-[#4ADE80]">
            <p className="flex items-center gap-2 font-semibold">
              <PixelIcon name="check" size={16} />
              Solicitação enviada
            </p>
            <p className="mt-1 text-xs text-[#F1F5F9]">{feedback.message}</p>
          </div>

          {feedback.mockResetToken && (
            <div className="border-2 border-[#38BDF8]/60 bg-[#0B0D14] p-3 text-xs text-[#94A3B8]">
              <p className="font-semibold text-[#38BDF8]">
                Código simulado (modo mock):
              </p>
              <p className="mt-1 font-mono text-sm text-[#F1F5F9]">
                {feedback.mockResetToken}
              </p>
            </div>
          )}

          <Link
            href={
              feedback.mockResetToken
                ? `/reset-password?token=${encodeURIComponent(feedback.mockResetToken)}`
                : '/reset-password'
            }
          >
            <PixelButton variant="primary" pixelFont fullWidth>
              Redefinir Senha Agora
            </PixelButton>
          </Link>
        </div>
      ) : (
        <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
          <PixelInput
            label="E-mail de recuperação"
            type="email"
            placeholder="dev@codebattle.dev"
            error={errors.email?.message}
            {...register('email')}
          />

          <PixelButton
            type="submit"
            variant="primary"
            pixelFont
            fullWidth
            loading={isSubmitting}
          >
            Enviar Código
          </PixelButton>
        </form>
      )}

      <p className="mt-5 text-center text-xs text-[#94A3B8]">
        Lembrou a senha?{' '}
        <Link href="/login" className="font-semibold text-[#38BDF8] hover:underline">
          Voltar ao login
        </Link>
      </p>
    </PixelCard>
  );
}
