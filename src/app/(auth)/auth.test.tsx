import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { resetMockDatabase } from '@/mocks/users.mock';
import { SessionProvider } from '@/stores/session-store';
import LoginPage from './login/page';
import RegisterPage from './register/page';
import ForgotPasswordPage from './forgot-password/page';
import ResetPasswordPage from './reset-password/page';

const pushMock = vi.fn();
const replaceMock = vi.fn();

vi.mock('next/navigation', () => ({
  useRouter: () => ({
    push: pushMock,
    replace: replaceMock,
  }),
  useSearchParams: () => new URLSearchParams(),
  usePathname: () => '/login',
}));

function renderWithSession(ui: React.ReactElement) {
  return render(<SessionProvider>{ui}</SessionProvider>);
}

describe('Fluxos de Autenticação (UI + Zod + MockAuthService)', () => {
  beforeEach(() => {
    resetMockDatabase();
    window.localStorage.clear();
    pushMock.mockReset();
    replaceMock.mockReset();
  });

  it('valida campos do cadastro e cria nova conta redirecionando para /lobby', async () => {
    const user = userEvent.setup();
    renderWithSession(<RegisterPage />);

    // Submete vazio para acionar erros de validação Zod
    await user.click(screen.getByRole('button', { name: /criar conta e jogar/i }));
    expect(
      await screen.findByText(/pelo menos 3 caracteres/i),
    ).toBeInTheDocument();

    // Preenche corretamente
    await user.type(screen.getByLabelText(/username único/i), 'hero_dev');
    await user.type(
      screen.getByLabelText(/e-mail de recuperação/i),
      'hero@codebattle.dev',
    );
    await user.type(screen.getByLabelText(/^senha$/i), 'HeroPass123');
    await user.type(screen.getByLabelText(/confirmar senha/i), 'HeroPass123');

    await user.click(screen.getByRole('button', { name: /criar conta e jogar/i }));

    await waitFor(() => {
      expect(pushMock).toHaveBeenCalledWith('/lobby');
    });
  });

  it('permite login via username e exibe erro em credenciais inválidas', async () => {
    const user = userEvent.setup();
    renderWithSession(<LoginPage />);

    await user.type(screen.getByLabelText(/username ou e-mail/i), 'pixel_dev');
    await user.type(screen.getByLabelText(/^senha$/i), 'WrongPass');
    await user.click(screen.getByRole('button', { name: /entrar na arena/i }));

    expect(
      await screen.findByText(/credenciais inválidas/i),
    ).toBeInTheDocument();

    // Agora com e-mail e senha correta
    await user.clear(screen.getByLabelText(/username ou e-mail/i));
    await user.clear(screen.getByLabelText(/^senha$/i));
    await user.type(
      screen.getByLabelText(/username ou e-mail/i),
      'dev@codebattle.dev',
    );
    await user.type(screen.getByLabelText(/^senha$/i), 'Battle123');
    await user.click(screen.getByRole('button', { name: /entrar na arena/i }));

    await waitFor(() => {
      expect(pushMock).toHaveBeenCalledWith('/lobby');
    });
  });

  it('executa fluxo completo de esqueci minha senha e redefinição de senha', async () => {
    const user = userEvent.setup();
    const { unmount } = renderWithSession(<ForgotPasswordPage />);

    await user.type(
      screen.getByLabelText(/e-mail de recuperação/i),
      'dev@codebattle.dev',
    );
    await user.click(screen.getByRole('button', { name: /enviar código/i }));

    expect(await screen.findByText('CB-RESET-2026')).toBeInTheDocument();
    unmount();

    renderWithSession(<ResetPasswordPage />);
    await user.type(
      screen.getByLabelText(/código de recuperação/i),
      'CB-RESET-2026',
    );
    await user.type(screen.getByLabelText(/^nova senha$/i), 'NewStrong99');
    await user.type(screen.getByLabelText(/confirmar nova senha/i), 'NewStrong99');
    await user.click(
      screen.getByRole('button', { name: /confirmar nova senha/i }),
    );

    expect(
      await screen.findByText(/senha redefinida com sucesso/i),
    ).toBeInTheDocument();
  });
});
