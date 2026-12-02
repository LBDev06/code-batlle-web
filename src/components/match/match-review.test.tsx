import React from 'react';
import { render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import { getMockDb, resetMockDatabase } from '@/mocks/users.mock';
import { SessionProvider } from '@/stores/session-store';
import { MatchReviewView } from './MatchReviewView';

describe('Tela Pós-Partida e Comparação de Soluções', () => {
  beforeEach(() => {
    resetMockDatabase();
  });

  it('exibe banner de vitória, variação de ELO e as duas soluções lado a lado', async () => {
    const demoUser = getMockDb().users[0]!.profile;

    render(
      <SessionProvider initialUser={demoUser}>
        <MatchReviewView matchId="match_seed_001" />
      </SessionProvider>,
    );

    expect(
      await screen.findByRole('heading', { name: /vitória!/i }),
    ).toBeInTheDocument();
    expect(screen.getByText('+18 ELO')).toBeInTheDocument();
    expect(screen.getByText('Soma de Dois Números')).toBeInTheDocument();

    // Ambos os jogadores e suas linguagens aparecem na comparação lado a lado
    expect(screen.getByText('pixel_dev')).toBeInTheDocument();
    expect(screen.getByText('tree_walker')).toBeInTheDocument();
    expect(screen.getByText('TypeScript')).toBeInTheDocument();
    expect(screen.getByText('Python 3')).toBeInTheDocument();
    expect(screen.getByText(/comparação de soluções/i)).toBeInTheDocument();

    // CTAs de navegação
    expect(screen.getByRole('link', { name: /nova partida/i })).toHaveAttribute(
      'href',
      '/lobby',
    );
  });

  it('exibe badge de partida amistosa sem ELO para partidas privadas', async () => {
    const demoUser = getMockDb().users[0]!.profile;

    render(
      <SessionProvider initialUser={demoUser}>
        <MatchReviewView matchId="match_seed_003" />
      </SessionProvider>,
    );

    expect(
      await screen.findByText(/partida amistosa • sem elo/i),
    ).toBeInTheDocument();
  });
});
