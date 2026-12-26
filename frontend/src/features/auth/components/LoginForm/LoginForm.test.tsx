import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ApiError } from '@/services/http';
import { authService } from '../../services/authService';
import type { AuthSession } from '../../types/auth.types';
import { LoginForm } from './LoginForm';

vi.mock('../../services/authService', () => ({
  authService: { login: vi.fn() },
}));

const loginMock = vi.mocked(authService.login);

const session: AuthSession = {
  user: { id: 'u-1', name: 'Ana', email: 'ana@empresa.com', roles: ['ADMIN'] },
};

function setup(props: Parameters<typeof LoginForm>[0] = {}) {
  const user = userEvent.setup();
  const onAuthenticated = vi.fn();
  render(<LoginForm onAuthenticated={onAuthenticated} {...props} />);
  return {
    user,
    onAuthenticated,
    identifier: screen.getByLabelText('E-mail ou usuário'),
    password: screen.getByLabelText('Senha'),
    submit: screen.getByRole('button', { name: /entrar/i }),
  };
}

beforeEach(() => {
  loginMock.mockReset();
});

describe('LoginForm — envio e validação (A2)', () => {
  it('mantém o botão de envio habilitado com o formulário vazio', () => {
    const { submit } = setup();
    expect(submit).toBeEnabled();
  });

  it('Enter com campos vazios mostra os erros e foca o primeiro campo', async () => {
    const { user, identifier, password } = setup();

    await user.click(identifier);
    await user.keyboard('{Enter}');

    expect(identifier).toHaveAttribute('aria-invalid', 'true');
    expect(password).toHaveAttribute('aria-invalid', 'true');
    expect(identifier).toHaveAccessibleDescription(/informe seu e-mail ou nome de usuário/i);
    expect(identifier).toHaveFocus();
    expect(loginMock).not.toHaveBeenCalled();
  });

  it('não acusa erro ao apenas passar por um campo vazio com Tab', async () => {
    const { user, identifier } = setup();
    await user.click(identifier);
    await user.tab();
    expect(identifier).not.toHaveAttribute('aria-invalid');
  });

  it('envia credenciais válidas pelo Enter e notifica o sucesso', async () => {
    loginMock.mockResolvedValue(session);
    const { user, identifier, password, onAuthenticated } = setup();

    await user.type(identifier, '  ana@empresa.com ');
    await user.type(password, 'segredo{Enter}');

    await waitFor(() => expect(onAuthenticated).toHaveBeenCalledWith(session));
    expect(loginMock).toHaveBeenCalledWith(
      { identifier: 'ana@empresa.com', password: 'segredo', rememberMe: false },
      expect.any(AbortSignal),
    );
  });
});

describe('LoginForm — envio duplicado (B3)', () => {
  it('ignora cliques e Enter repetidos enquanto a requisição está em andamento', async () => {
    let resolveLogin: (value: AuthSession) => void = () => {};
    loginMock.mockImplementation(() => new Promise((resolve) => (resolveLogin = resolve)));
    const { user, identifier, password, submit } = setup();

    await user.type(identifier, 'ana@empresa.com');
    await user.type(password, 'segredo');
    await user.click(submit);
    await user.click(submit);
    await user.type(password, '{Enter}');
    fireEvent.submit(submit.closest('form')!);

    expect(loginMock).toHaveBeenCalledTimes(1);
    // Durante o carregamento o botão continua focável e é anunciado como indisponível.
    expect(submit).toHaveAttribute('aria-disabled', 'true');
    expect(submit).toHaveAttribute('aria-busy', 'true');
    expect(submit).toBeEnabled();

    resolveLogin(session);
    // Após o sucesso o formulário sai de cena: não há como reenviar.
    await screen.findByRole('heading', { name: 'Login realizado com sucesso!' });
    expect(screen.queryByRole('button', { name: /entrar/i })).not.toBeInTheDocument();
    expect(loginMock).toHaveBeenCalledTimes(1);
  });
});

describe('LoginForm — confirmação de sucesso', () => {
  it('substitui o formulário pela confirmação e move o foco para ela', async () => {
    loginMock.mockResolvedValue(session);
    const { user, identifier, password } = setup();

    await user.type(identifier, 'ana@empresa.com');
    await user.type(password, 'segredo{Enter}');

    const heading = await screen.findByRole('heading', { name: 'Login realizado com sucesso!' });
    expect(heading).toHaveFocus();
    expect(heading).toHaveAccessibleDescription('Autenticação demonstrativa concluída.');
    expect(screen.getByRole('status')).toContainElement(heading);
    expect(screen.queryByLabelText('Senha')).not.toBeInTheDocument();
  });

  it('não exibe a confirmação quando as credenciais são recusadas', async () => {
    loginMock.mockRejectedValue(new ApiError('http', 'fail', { status: 401 }));
    const { user, identifier, password } = setup();

    await user.type(identifier, 'ana@empresa.com');
    await user.type(password, 'errada{Enter}');

    expect(await screen.findByRole('alert')).toHaveTextContent('E-mail, usuário ou senha incorretos');
    expect(screen.queryByText('Login realizado com sucesso!')).not.toBeInTheDocument();
    expect(screen.getByLabelText('Senha')).toBeInTheDocument();
  });
});

describe('LoginForm — erros da API (M3)', () => {
  it('credenciais recusadas: mensagem padronizada, senha limpa e foco na senha', async () => {
    loginMock.mockRejectedValue(
      new ApiError('http', 'fail', { status: 401, problem: { detail: 'Usuário ana@empresa.com não existe' } }),
    );
    const { user, identifier, password } = setup();

    await user.type(identifier, 'ana@empresa.com');
    await user.type(password, 'errada{Enter}');

    const alert = await screen.findByRole('alert');
    expect(alert).toHaveTextContent('E-mail, usuário ou senha incorretos');
    expect(alert).not.toHaveTextContent('não existe');
    expect(password).toHaveValue('');
    expect(password).toHaveFocus();
  });

  it('permite tentar novamente após uma falha', async () => {
    loginMock.mockRejectedValueOnce(new ApiError('network', 'x')).mockResolvedValueOnce(session);
    const { user, identifier, password, submit, onAuthenticated } = setup();

    await user.type(identifier, 'ana@empresa.com');
    await user.type(password, 'segredo{Enter}');
    expect(await screen.findByRole('alert')).toHaveTextContent('Não foi possível conectar');

    await user.click(submit);
    await waitFor(() => expect(onAuthenticated).toHaveBeenCalled());
    expect(loginMock).toHaveBeenCalledTimes(2);
  });
});

describe('LoginForm — campo de senha (B1, B2)', () => {
  it('botão de visibilidade tem rótulo fixo e informa o estado por aria-pressed', async () => {
    const { user, password } = setup();
    const toggle = screen.getByRole('button', { name: 'Mostrar senha' });

    expect(toggle).toHaveAttribute('aria-pressed', 'false');
    expect(password).toHaveAttribute('type', 'password');

    await user.click(toggle);

    expect(screen.getByRole('button', { name: 'Mostrar senha' })).toHaveAttribute('aria-pressed', 'true');
    expect(password).toHaveAttribute('type', 'text');
  });

  it('anuncia o Caps Lock em uma região viva', () => {
    const { password } = setup();
    const liveRegion = screen.getByRole('status');
    expect(liveRegion).toHaveAttribute('aria-live', 'polite');
    expect(liveRegion).toBeEmptyDOMElement();

    fireEvent.keyDown(password, { key: 'A', modifierCapsLock: true });
    expect(liveRegion).toHaveTextContent('Caps Lock está ativado');

    fireEvent.keyUp(password, { key: 'A', modifierCapsLock: false });
    expect(liveRegion).toBeEmptyDOMElement();
  });
});

describe('LoginForm — recuperação de senha (M6)', () => {
  it('sem página configurada, orienta o usuário em vez de navegar', async () => {
    const { user } = setup();
    const trigger = screen.getByRole('button', { name: 'Esqueci minha senha' });

    expect(screen.queryByRole('link', { name: 'Esqueci minha senha' })).not.toBeInTheDocument();
    expect(trigger).toHaveAttribute('aria-expanded', 'false');

    await user.click(trigger);

    expect(trigger).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByText(/solicite a redefinição/i)).toBeInTheDocument();
  });

  it('com página configurada, renderiza um link', () => {
    setup({ forgotPasswordHref: '/recuperar-senha' });
    expect(screen.getByRole('link', { name: 'Esqueci minha senha' })).toHaveAttribute('href', '/recuperar-senha');
  });
});
