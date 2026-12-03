import React from 'react';
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { getMockDb, resetMockDatabase } from '@/mocks/users.mock';
import { MOCK_PROBLEMS } from '@/mocks/problems.mock';
import { MockBattleSocketClient } from '@/services';
import { SessionProvider } from '@/stores/session-store';
import { BattleTimer } from './BattleTimer';
import { EmoteTray } from './EmoteTray';
import { ReconnectOverlay } from './ReconnectOverlay';
import { BattleArenaView } from './BattleArenaView';

const pushMock = vi.fn();

vi.mock('next/navigation', () => ({
  useRouter: () => ({
    push: pushMock,
    replace: vi.fn(),
  }),
  usePathname: () => '/battle/ranked_easy_test',
}));

// Mock leve do Monaco Editor para ambiente jsdom
vi.mock('@monaco-editor/react', () => ({
  default: ({
    value,
    onChange,
    language,
  }: {
    value?: string;
    onChange?: (val: string) => void;
    language?: string;
  }) => (
    <textarea
      aria-label="Editor de código"
      data-language={language}
      value={value ?? ''}
      onChange={(e) => onChange?.(e.target.value)}
    />
  ),
}));

describe('Arena de Batalha 1v1', () => {
  beforeEach(() => {
    resetMockDatabase();
    pushMock.mockReset();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  describe('BattleTimer (Fake Timers)', () => {
    it('ativa alerta visual nos últimos 60s e dispara onTimeout ao zerar', () => {
      vi.useFakeTimers();
      const base = new Date('2026-06-01T12:00:00.000Z');
      vi.setSystemTime(base);

      const endsAt = new Date(base.getTime() + 62_000).toISOString();
      const onTimeout = vi.fn();

      render(<BattleTimer endsAt={endsAt} onTimeout={onTimeout} />);

      const timer = screen.getByRole('timer');
      expect(timer).toHaveTextContent('01:02');
      expect(timer).toHaveAttribute('data-alert', 'false');

      act(() => {
        vi.advanceTimersByTime(3_000);
      });
      expect(timer).toHaveTextContent('00:59');
      expect(timer).toHaveAttribute('data-alert', 'true');

      act(() => {
        vi.advanceTimersByTime(60_000);
      });
      expect(timer).toHaveTextContent('00:00');
      expect(onTimeout).toHaveBeenCalledTimes(1);
    });
  });

  describe('EmoteTray & ReconnectOverlay', () => {
    it('dispara emote e respeita cooldown ativo', async () => {
      const user = userEvent.setup();
      const onSend = vi.fn();

      const { rerender } = render(
        <EmoteTray cooldownUntil={0} onSendEmote={onSend} />,
      );

      const ggButton = screen.getByRole('button', { name: /enviar emote gg/i });
      await user.click(ggButton);
      expect(onSend).toHaveBeenCalledWith('gg');

      rerender(
        <EmoteTray cooldownUntil={Date.now() + 3000} onSendEmote={onSend} />,
      );
      expect(ggButton).toBeDisabled();
    });

    it('exibe overlay de reconexão de 60s e permite acionar reconexão', async () => {
      const user = userEvent.setup();
      const onReconnect = vi.fn();

      render(
        <ReconnectOverlay
          reconnectState={{
            disconnectedUserId: 'usr_opp',
            remainingSeconds: 47,
          }}
          currentUserId="usr_me"
          opponentName="byte_ninja"
          onSimulateReconnect={onReconnect}
        />,
      );

      expect(screen.getByRole('alertdialog')).toBeInTheDocument();
      expect(screen.getByText('47s')).toBeInTheDocument();
      expect(screen.getByText(/byte_ninja desconectou/i)).toBeInTheDocument();

      await user.click(
        screen.getByRole('button', { name: /reconectar agora/i }),
      );
      expect(onReconnect).toHaveBeenCalledTimes(1);
    });
  });

  describe('BattleArenaView (Integração completa)', () => {
    it('permite trocar linguagem, testar código, enviar solução 100% e redirecionar ao pós-partida', async () => {
      const user = userEvent.setup();
      const demoUser = getMockDb().users[0]!.profile;

      render(
        <SessionProvider initialUser={demoUser}>
          <BattleArenaView
            matchId="ranked_easy_match001"
            socketFactory={() =>
              new MockBattleSocketClient({ botTickMs: 60_000 })
            }
          />
        </SessionProvider>,
      );

      // Aguarda enunciado carregar
      const problem = MOCK_PROBLEMS[0]!;
      expect(
        await screen.findByRole('heading', { name: problem.title }),
      ).toBeInTheDocument();

      // Troca linguagem para Python e volta para JavaScript pelo menu customizado
      const langSelect = screen.getByRole('combobox', {
        name: /linguagem de programação/i,
      });
      expect(langSelect).toHaveTextContent('JavaScript');
      await user.click(langSelect);
      expect(langSelect).toHaveAttribute('aria-expanded', 'true');

      await user.click(screen.getByRole('option', { name: /python 3/i }));
      expect(langSelect).toHaveAttribute('aria-expanded', 'false');
      expect(langSelect).toHaveTextContent('Python 3');

      await user.click(langSelect);
      await user.click(screen.getByRole('option', { name: /javascript/i }));
      expect(langSelect).toHaveTextContent('JavaScript');

      // Cola a solução de referência no editor
      const editor = await screen.findByLabelText(/editor de código/i);
      fireEvent.change(editor, {
        target: { value: problem.referenceSolutions.javascript },
      });

      // Ação Testar (casos públicos)
      await user.click(screen.getByRole('button', { name: /^testar$/i }));
      expect(await screen.findByText(/exemplos aprovados/i)).toBeInTheDocument();

      // Ação Enviar (suíte completa -> vitória imediata)
      await user.click(screen.getByRole('button', { name: /^enviar$/i }));

      await waitFor(() => {
        expect(pushMock).toHaveBeenCalledWith('/match/ranked_easy_match001');
      });
    });

    it('abre confirmação de desistência e encerra partida ao confirmar', async () => {
      const user = userEvent.setup();
      const demoUser = getMockDb().users[0]!.profile;

      render(
        <SessionProvider initialUser={demoUser}>
          <BattleArenaView
            matchId="ranked_easy_forfeit01"
            socketFactory={() =>
              new MockBattleSocketClient({ botTickMs: 60_000 })
            }
          />
        </SessionProvider>,
      );

      expect(
        await screen.findByRole('button', { name: /desistir/i }),
      ).toBeInTheDocument();

      await user.click(screen.getByRole('button', { name: /desistir/i }));
      expect(
        screen.getByRole('dialog'),
      ).toBeInTheDocument();

      await user.click(
        screen.getByRole('button', { name: /confirmar desistência/i }),
      );

      await waitFor(() => {
        expect(pushMock).toHaveBeenCalledWith('/match/ranked_easy_forfeit01');
      });
    });
  });
});
