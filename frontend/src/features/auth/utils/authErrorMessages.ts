import type { AlertTone } from '@/components/ui/Alert';
import { isApiError, type ApiError } from '@/services/http';

/** Categorias de falha de login exibidas ao usuário. */
export type AuthErrorReason =
  | 'not_configured'
  | 'network'
  | 'timeout'
  | 'invalid_response'
  | 'invalid_request'
  | 'invalid_credentials'
  | 'forbidden'
  | 'locked'
  | 'rate_limited'
  | 'service_unavailable'
  | 'unknown';

export interface AuthErrorMessage {
  reason: AuthErrorReason;
  tone: AlertTone;
  title: string;
  description: string;
  /** Mantém o aviso visível enquanto o usuário edita os campos. */
  persistent?: boolean;
}

type MessageTemplate = Omit<AuthErrorMessage, 'reason'>;

/**
 * Catálogo fechado de mensagens. Textos vindos do servidor (`detail`, `title`)
 * nunca são exibidos: podem expor detalhes internos ou revelar se uma conta existe.
 */
const MESSAGES: Record<AuthErrorReason, MessageTemplate> = {
  not_configured: {
    tone: 'error',
    title: 'Serviço de autenticação indisponível',
    description: 'Não foi possível conectar ao serviço no momento. Tente novamente mais tarde.',
  },
  network: {
    tone: 'error',
    title: 'Não foi possível conectar',
    description: 'Verifique sua conexão com a internet e tente novamente.',
  },
  timeout: {
    tone: 'warning',
    title: 'O servidor demorou para responder',
    description: 'Aguarde alguns instantes e tente novamente.',
  },
  invalid_response: {
    tone: 'error',
    title: 'Resposta inesperada do servidor',
    description: 'Não foi possível concluir o acesso. Tente novamente em instantes.',
  },
  invalid_request: {
    tone: 'error',
    title: 'Confira os dados informados',
    description: 'Alguns campos não estão no formato esperado.',
  },
  invalid_credentials: {
    tone: 'error',
    title: 'E-mail, usuário ou senha incorretos',
    description: 'Verifique suas credenciais e tente novamente.',
  },
  forbidden: {
    tone: 'error',
    title: 'Acesso não permitido',
    description: 'Sua conta não tem permissão para acessar. Fale com o administrador da sua organização.',
  },
  locked: {
    tone: 'warning',
    title: 'Conta temporariamente bloqueada',
    description: 'Por segurança, o acesso foi bloqueado. Fale com o administrador da sua organização.',
  },
  rate_limited: {
    tone: 'warning',
    title: 'Muitas tentativas de acesso',
    description: 'Por segurança, aguarde alguns instantes antes de tentar novamente.',
  },
  service_unavailable: {
    tone: 'error',
    title: 'Instabilidade no serviço',
    description: 'Estamos trabalhando para normalizar o acesso. Tente novamente em instantes.',
  },
  unknown: {
    tone: 'error',
    title: 'Não foi possível entrar',
    description: 'Tente novamente. Se o problema persistir, fale com o suporte.',
  },
};

/** Mensagens extras exibidas apenas em desenvolvimento para orientar a configuração. */
const DEV_HINTS: Partial<Record<AuthErrorReason, MessageTemplate>> = {
  not_configured: {
    tone: 'info',
    title: 'Integração com a API pendente',
    description: 'Defina VITE_API_BASE_URL no arquivo .env.local para conectar ao serviço de autenticação.',
    persistent: true,
  },
};

/** Códigos de negócio aceitos do backend (`ProblemDetail.code`). Códigos desconhecidos são ignorados. */
const KNOWN_CODES: Record<string, AuthErrorReason> = {
  AUTH_INVALID_CREDENTIALS: 'invalid_credentials',
  AUTH_ACCOUNT_LOCKED: 'locked',
  AUTH_ACCOUNT_DISABLED: 'forbidden',
  AUTH_RATE_LIMITED: 'rate_limited',
};

function reasonFromStatus(status?: number): AuthErrorReason {
  if (status === undefined) return 'unknown';
  if (status === 400 || status === 422) return 'invalid_request';
  if (status === 401) return 'invalid_credentials';
  if (status === 403) return 'forbidden';
  if (status === 423) return 'locked';
  if (status === 429) return 'rate_limited';
  // 404/405: endpoint inexistente ou URL base incorreta — tratado como indisponibilidade.
  if (status === 404 || status === 405 || status >= 500) return 'service_unavailable';
  return 'unknown';
}

function classifyApiError(error: ApiError): AuthErrorReason {
  switch (error.kind) {
    case 'not_configured':
    case 'network':
    case 'timeout':
    case 'invalid_response':
      return error.kind;
    case 'aborted':
      return 'unknown';
    case 'http': {
      const code = error.problem?.code;
      if (typeof code === 'string' && Object.hasOwn(KNOWN_CODES, code)) return KNOWN_CODES[code];
      return reasonFromStatus(error.status);
    }
  }
}

/** Classifica qualquer falha de login em uma categoria conhecida. */
export function classifyAuthError(error: unknown): AuthErrorReason {
  return isApiError(error) ? classifyApiError(error) : 'unknown';
}

function formatWait(seconds: number): string {
  if (seconds < 60) return seconds === 1 ? '1 segundo' : `${seconds} segundos`;
  const minutes = Math.ceil(seconds / 60);
  return minutes === 1 ? '1 minuto' : `${minutes} minutos`;
}

interface ResolveOptions {
  /** Inclui orientações de configuração voltadas a desenvolvedores. */
  includeSetupHints?: boolean;
}

/** Converte qualquer falha de login em uma mensagem segura e padronizada. */
export function resolveAuthError(
  error: unknown,
  { includeSetupHints = import.meta.env.DEV }: ResolveOptions = {},
): AuthErrorMessage {
  const reason = classifyAuthError(error);
  const template = (includeSetupHints && DEV_HINTS[reason]) || MESSAGES[reason];
  const message: AuthErrorMessage = { reason, ...template };

  if (reason === 'rate_limited' && isApiError(error) && error.retryAfterSeconds) {
    message.description = `Por segurança, aguarde ${formatWait(error.retryAfterSeconds)} antes de tentar novamente.`;
  }

  return message;
}
