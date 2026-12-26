/** Dados do formulário (camada de UI). */
export interface LoginFormValues {
  identifier: string;
  password: string;
  rememberMe: boolean;
}

export type LoginField = 'identifier' | 'password';

export type LoginFieldErrors = Partial<Record<LoginField, string>>;

/**
 * Contrato de requisição esperado pelo backend:
 * `POST /v1/auth/login` → espelha um `record LoginRequest(String username, String password, boolean rememberMe)`.
 */
export interface LoginRequestDTO {
  username: string;
  password: string;
  rememberMe: boolean;
}

export interface AuthenticatedUser {
  id: string;
  name: string;
  email: string;
  roles: string[];
}

/**
 * Contrato de resposta esperado. A sessão/token deve trafegar em cookie
 * HttpOnly definido pelo servidor — nunca no corpo para ser guardado no navegador.
 */
export interface LoginResponseDTO {
  user: AuthenticatedUser;
  /** ISO-8601, opcional. */
  expiresAt?: string;
}

export type AuthSession = LoginResponseDTO;
