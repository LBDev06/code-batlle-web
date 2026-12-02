'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { forgotPasswordSchema, type ForgotPasswordFormValues } from '@/domain';
import { getAuthService } from '@/services';
import {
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
    <PixelCard variant="elevated" className="p-7 sm:p-8">
      <div className="mb-6">
        <h1 className="font-display text-2xl font-semibold tracking-tight text-[#F0F2F5]">
          Recuperar senha
        </h1>
        <p className="mt-1.5 text-sm leading-relaxed text-[#98A0AD]">
          Informe seu e-mail cadastrado para receber o código de redefinição.
        </p>
      </div>

      {feedback ? (
        <div className="animate-tab-in space-y-4" role="status">
          <div className="rounded-xl border border-[#2ECC8F]/30 bg-[#2ECC8F]/10 p-4 text-sm text-[#48DCA3]">
            <p className="flex items-center gap-2 font-medium">
              <PixelIcon name="check" size={16} />
              Solicitação enviada
            </p>
            <p className="mt-1.5 text-xs leading-relaxed text-[#D8DEE6]">
              {feedback.message}
            </p>
          </div>

          {feedback.mockResetToken && (
            <div className="rounded-xl border border-[#4C7EFF]/25 bg-[#131416] p-3.5 text-xs text-[#98A0AD]">
              <p className="font-medium text-[#7CA3FF]">
                Código simulado (modo mock)
              </p>
              <p className="mt-1 font-mono text-sm text-[#F0F2F5]">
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
            className="block"
          >
            <PixelButton variant="primary" pixelFont fullWidth>
              Redefinir senha agora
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

      <p className="mt-6 text-center text-xs text-[#98A0AD]">
        Lembrou a senha?{' '}
        <Link
          href="/login"
          className="font-medium text-[#7CA3FF] transition-colors hover:text-[#A3BFFF]"
        >
          Voltar ao login
        </Link>
      </p>
    </PixelCard>
  );
}
