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

  it('exibe bio, melhor sequência de vitórias e permite enviar/remover foto e editar dados estendidos', async () => {
    const user = userEvent.setup();
    const demoUser = getMockDb().users[0]!.profile;

    render(
      <SessionProvider initialUser={demoUser}>
        <ProfilePage />
      </SessionProvider>,
    );

    // Bio, melhor sequência de vitórias, sequência atual e metadados iniciais
    expect(
      screen.getByText(/engenheiro full-stack apaixonado por algoritmos/i),
    ).toBeInTheDocument();
    expect(screen.getByText(/melhor sequência/i)).toBeInTheDocument();
    expect(screen.getByText(/3 seguidas/i)).toBeInTheDocument();
    expect(screen.getByText('São Paulo, BR')).toBeInTheDocument();
    expect(screen.getByText('@pixel-dev')).toBeInTheDocument();
    expect(
      screen.getByRole('progressbar', {
        name: /progresso para a próxima faixa de elo/i,
      }),
    ).toBeInTheDocument();

    // Abre aba Editar Perfil
    await user.click(screen.getByRole('tab', { name: /editar perfil/i }));

    // Rejeita arquivo com formato inválido (passando applyAccept: false)
    const fileInput = screen.getByLabelText(
      /enviar foto de perfil/i,
    ) as HTMLInputElement;
    const badFile = new File(['abc'], 'notes.txt', { type: 'text/plain' });
    await userEvent.upload(fileInput, badFile, { applyAccept: false });
    expect(
      await screen.findByText(/formato não suportado/i),
    ).toBeInTheDocument();

    // Envia foto PNG válida
    const pngFile = new File(
      [new Uint8Array([137, 80, 78, 71])],
      'avatar.png',
      { type: 'image/png' },
    );
    await user.upload(fileInput, pngFile);
    expect(
      await screen.findByText(/foto de perfil atualizada com sucesso/i),
    ).toBeInTheDocument();
    const avatarImages = screen.getAllByRole('img', {
      name: /foto de perfil de pixel_dev/i,
    });
    expect(avatarImages.length).toBeGreaterThanOrEqual(1);
    expect(avatarImages[0]).toHaveAttribute(
      'src',
      expect.stringMatching(/^data:image\/png;base64,/),
    );

    // Remove a foto personalizada
    await user.click(screen.getByRole('button', { name: /remover foto/i }));
    expect(
      await screen.findByText(/foto removida\. avatar padrão restaurado/i),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole('img', { name: /foto de perfil de pixel_dev/i }),
    ).not.toBeInTheDocument();

    // Edita bio, linguagem principal, localização e GitHub
    const bioInput = screen.getByLabelText(/^bio$/i);
    await user.clear(bioInput);
    await user.type(bioInput, 'Especialista em árvores, grafos e Python.');
    await user.click(screen.getByRole('button', { name: /^python 3$/i }));

    const locationInput = screen.getByLabelText(/localização/i);
    await user.clear(locationInput);
    await user.type(locationInput, 'Belo Horizonte, BR');

    const githubInput = screen.getByLabelText(/github/i);
    await user.clear(githubInput);
    await user.type(githubInput, 'pixel-arena');

    await user.click(screen.getByRole('button', { name: /salvar alterações/i }));

    expect(
      await screen.findByText(/perfil atualizado com sucesso/i),
    ).toBeInTheDocument();
    expect(
      screen.getByText('Especialista em árvores, grafos e Python.'),
    ).toBeInTheDocument();
    expect(screen.getByText('Belo Horizonte, BR')).toBeInTheDocument();
    expect(screen.getByText('@pixel-arena')).toBeInTheDocument();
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
