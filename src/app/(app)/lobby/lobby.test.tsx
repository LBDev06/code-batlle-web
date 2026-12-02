import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { getMockDb, resetMockDatabase } from '@/mocks/users.mock';
import { SessionProvider } from '@/stores/session-store';
import LobbyPage from './page';
import { PrivateRoomView } from '@/components/lobby/PrivateRoomView';

const pushMock = vi.fn();

vi.mock('next/navigation', () => ({
  useRouter: () => ({
    push: pushMock,
    replace: vi.fn(),
  }),
  usePathname: () => '/lobby',
}));

describe('Lobby e Salas Privadas', () => {
  beforeEach(() => {
    resetMockDatabase();
    pushMock.mockReset();
  });

  it('seleciona dificuldade no Lobby, abre modal de fila ranqueada e permite cancelar', async () => {
    const user = userEvent.setup();
    const demoUser = getMockDb().users[0]!.profile;

    render(
      <SessionProvider initialUser={demoUser}>
        <LobbyPage />
      </SessionProvider>,
    );

    const hardRadio = screen.getByRole('radio', { name: /difícil/i });
    await user.click(hardRadio);
    expect(hardRadio).toHaveAttribute('aria-checked', 'true');
    expect(screen.getByText(/Difícil \(40 minutos\)/i)).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /buscar partida/i }));
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    expect(screen.getByText(/buscando adversário/i)).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /cancelar busca/i }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('cria uma sala privada com tempo customizado e redireciona para /room/[code]', async () => {
    const user = userEvent.setup();
    const demoUser = getMockDb().users[0]!.profile;

    render(
      <SessionProvider initialUser={demoUser}>
        <LobbyPage />
      </SessionProvider>,
    );

    const durationInput = screen.getByLabelText(/tempo \(min\)/i);
    await user.clear(durationInput);
    await user.type(durationInput, '35');

    await user.click(
      screen.getByRole('button', { name: /criar sala privada/i }),
    );

    await waitFor(() => {
      expect(pushMock).toHaveBeenCalledWith(
        expect.stringMatching(/^\/room\/CB-[A-Z0-9]{4}$/),
      );
    });
  });

  it('permite ao host configurar sala privada, simular convidado e iniciar partida', async () => {
    const user = userEvent.setup();
    const demoUser = getMockDb().users[0]!.profile;

    // Cria sala diretamente no mock db com demoUser como host
    getMockDb().rooms['CB-TEST'] = {
      code: 'CB-TEST',
      inviteUrl: '/room/CB-TEST',
      hostId: demoUser.id,
      difficulty: 'EASY',
      durationMinutes: 15,
      status: 'WAITING',
      players: [
        {
          userId: demoUser.id,
          username: demoUser.username,
          avatarId: demoUser.avatarId,
          elo: demoUser.elo,
          isHost: true,
          isReady: true,
        },
      ],
      createdAt: new Date().toISOString(),
    };

    render(
      <SessionProvider initialUser={demoUser}>
        <PrivateRoomView code="CB-TEST" />
      </SessionProvider>,
    );

    expect(
      await screen.findByRole('heading', { name: /CB-TEST/i }),
    ).toBeInTheDocument();

    // Botão iniciar fica desabilitado sem segundo jogador
    expect(
      screen.getByRole('button', { name: /iniciar partida/i }),
    ).toBeDisabled();

    // Atualiza duração
    const durationInput = screen.getByLabelText(/duração \(minutos\)/i);
    await user.clear(durationInput);
    await user.type(durationInput, '30');
    await user.click(
      screen.getByRole('button', { name: /salvar configurações/i }),
    );

    expect(
      await screen.findByText(/configurações da sala atualizadas/i),
    ).toBeInTheDocument();

    // Simula convidado e inicia batalha
    await user.click(
      screen.getByRole('button', { name: /simular convidado/i }),
    );
    const startBtn = await screen.findByRole('button', {
      name: /iniciar partida/i,
    });
    expect(startBtn).not.toBeDisabled();

    await user.click(startBtn);
    await waitFor(() => {
      expect(pushMock).toHaveBeenCalledWith(
        expect.stringMatching(/^\/battle\/private_cb_test_/),
      );
    });
  });
});
