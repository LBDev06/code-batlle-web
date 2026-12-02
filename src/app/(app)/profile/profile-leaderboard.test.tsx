import React from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it } from 'vitest';
import { getMockDb, resetMockDatabase } from '@/mocks/users.mock';
import { SessionProvider } from '@/stores/session-store';
import ProfilePage from './page';
import LeaderboardPage from '../leaderboard/page';

describe('Perfil, Histórico e Ranking Global', () => {
  beforeEach(() => {
    resetMockDatabase();
  });

  it('exibe estatísticas, histórico clicável e permite editar perfil e alterar senha', async () => {
    const user = userEvent.setup();
    const demoUser = getMockDb().users[0]!.profile;

    render(
      <SessionProvider initialUser={demoUser}>
        <ProfilePage />
      </SessionProvider>,
    );

    // Histórico carregado com links para /match/[id]
    expect(await screen.findByText('Soma de Dois Números')).toBeInTheDocument();
    const diffLinks = screen.getAllByRole('link', { name: /ver diff/i });
    expect(diffLinks[0]).toHaveAttribute('href', '/match/match_seed_001');

    // Aba Editar Perfil
    await user.click(screen.getByRole('tab', { name: /editar perfil/i }));
    const usernameInput = screen.getByLabelText(/^username$/i);
    await user.clear(usernameInput);
    await user.type(usernameInput, 'pixel_dev_v2');
    await user.click(screen.getByRole('button', { name: /salvar alterações/i }));

    expect(
      await screen.findByText(/perfil atualizado com sucesso/i),
    ).toBeInTheDocument();

    // Aba Alterar Senha
    await user.click(screen.getByRole('tab', { name: /alterar senha/i }));
    await user.type(screen.getByLabelText(/senha atual/i), 'SenhaErrada');
    await user.type(screen.getByLabelText(/^nova senha$/i), 'NovaSenha123');
    await user.type(
      screen.getByLabelText(/confirmar nova senha/i),
      'NovaSenha123',
    );
    await user.click(screen.getByRole('button', { name: /atualizar senha/i }));

    expect(await screen.findByText(/senha atual incorreta/i)).toBeInTheDocument();

    // Agora com senha atual correta
    await user.clear(screen.getByLabelText(/senha atual/i));
    await user.type(screen.getByLabelText(/senha atual/i), 'Battle123');
    await user.click(screen.getByRole('button', { name: /atualizar senha/i }));

    expect(
      await screen.findByText(/senha alterada com sucesso/i),
    ).toBeInTheDocument();
  });

  it('renderiza Ranking Global paginado com destaque da posição do usuário atual', async () => {
    const user = userEvent.setup();
    const demoUser = getMockDb().users[0]!.profile;

    render(
      <SessionProvider initialUser={demoUser}>
        <LeaderboardPage />
      </SessionProvider>,
    );

    expect(await screen.findByText('algo_master')).toBeInTheDocument();
    expect(screen.getByText('#13')).toBeInTheDocument();
    expect(screen.getByText(/PÁGINA 1 DE 3/i)).toBeInTheDocument();

    // Avança para página 2 (onde pixel_dev #13 aparece na tabela)
    await user.click(screen.getByRole('button', { name: /próxima/i }));
    expect(await screen.findByText(/PÁGINA 2 DE 3/i)).toBeInTheDocument();
    expect(screen.getByText('VOCÊ')).toBeInTheDocument();
  });
});
