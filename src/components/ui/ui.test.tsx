import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import {
  HpProgressBar,
  PixelBadge,
  PixelButton,
  PixelCard,
  PixelInput,
  PixelModal,
  UserAvatar,
} from './index';

describe('Design System UI Components', () => {
  describe('PixelButton', () => {
    it('renderiza texto e dispara clique', async () => {
      const user = userEvent.setup();
      const onClick = vi.fn();

      render(<PixelButton onClick={onClick}>Jogar 1v1</PixelButton>);

      const button = screen.getByRole('button', { name: 'Jogar 1v1' });
      await user.click(button);

      expect(onClick).toHaveBeenCalledTimes(1);
    });

    it('desabilita e exibe estado de carregamento quando loading=true', () => {
      render(<PixelButton loading>Enviar</PixelButton>);

      const button = screen.getByRole('button', { name: 'Carregando...' });
      expect(button).toBeDisabled();
      expect(button).toHaveAttribute('aria-busy', 'true');
    });
  });

  describe('PixelCard & PixelBadge', () => {
    it('renderiza conteúdo do card e badge', () => {
      render(
        <PixelCard variant="highlight">
          <PixelBadge variant="emerald">RANQUEADA</PixelBadge>
          <p>Duelo ativo</p>
        </PixelCard>,
      );

      expect(screen.getByText('RANQUEADA')).toBeInTheDocument();
      expect(screen.getByText('Duelo ativo')).toBeInTheDocument();
    });
  });

  describe('HpProgressBar', () => {
    it('exibe atributos acessíveis e segmentos proporcionais ao progresso', () => {
      render(<HpProgressBar passed={4} total={8} label="Seus testes" />);

      const bar = screen.getByRole('progressbar', { name: 'Seus testes' });
      expect(bar).toHaveAttribute('aria-valuenow', '4');
      expect(bar).toHaveAttribute('aria-valuemax', '8');
      expect(screen.getByText('4 / 8')).toBeInTheDocument();

      const filled = bar.querySelectorAll('[data-filled="true"]');
      expect(filled).toHaveLength(4);
    });

    it('limita o progresso exibido ao total máximo de testes', () => {
      render(<HpProgressBar passed={15} total={10} label="Oponente" />);

      const bar = screen.getByRole('progressbar', { name: 'Oponente' });
      expect(bar).toHaveAttribute('aria-valuenow', '10');
      expect(screen.getByText('10 / 10')).toBeInTheDocument();
    });
  });

  describe('PixelInput', () => {
    it('associa label ao campo e exibe erro com role alert', async () => {
      const user = userEvent.setup();

      render(
        <PixelInput
          label="Username"
          placeholder="pixel_dev"
          error="Username obrigatório"
        />,
      );

      const input = screen.getByLabelText('Username');
      expect(input).toHaveAttribute('aria-invalid', 'true');
      expect(screen.getByRole('alert')).toHaveTextContent(
        'Username obrigatório',
      );

      await user.type(input, 'coder');
      expect(input).toHaveValue('coder');
    });
  });

  describe('PixelModal', () => {
    it('não renderiza quando open=false', () => {
      render(
        <PixelModal open={false} title="Desistir">
          <p>Confirmar?</p>
        </PixelModal>,
      );

      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    });

    it('renderiza diálogo e fecha via botão ou tecla Escape', async () => {
      const user = userEvent.setup();
      const onClose = vi.fn();

      render(
        <PixelModal
          open
          onClose={onClose}
          title="Desistir da partida"
          description="Você perderá automaticamente."
        >
          <p>Tem certeza?</p>
        </PixelModal>,
      );

      expect(screen.getByRole('dialog')).toBeInTheDocument();
      expect(screen.getByText('Desistir da partida')).toBeInTheDocument();

      await user.keyboard('{Escape}');
      expect(onClose).toHaveBeenCalledTimes(1);

      await user.click(screen.getByRole('button', { name: 'Fechar modal' }));
      expect(onClose).toHaveBeenCalledTimes(2);
    });
  });

  describe('UserAvatar', () => {
    it('renderiza avatar padrão quando avatarUrl não está definido', () => {
      const { container } = render(
        <UserAvatar avatarId="neon-mage" username="pixel_dev" />,
      );

      expect(screen.queryByRole('img')).not.toBeInTheDocument();
      expect(container).toHaveTextContent('✦');
    });

    it('renderiza imagem enviada e faz fallback para o avatar padrão em erro', () => {
      const { container } = render(
        <UserAvatar
          avatarId="cyber-knight"
          avatarUrl="data:image/png;base64,iVBORw0KGgo="
          username="pixel_dev"
        />,
      );

      const img = screen.getByRole('img', {
        name: /foto de perfil de pixel_dev/i,
      });
      expect(img).toHaveAttribute(
        'src',
        'data:image/png;base64,iVBORw0KGgo=',
      );

      fireEvent.error(img);
      expect(screen.queryByRole('img')).not.toBeInTheDocument();
      expect(container).toHaveTextContent('⚔️');
    });
  });
});
