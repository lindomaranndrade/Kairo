import { request } from '@/services/http';
import type { AuthSession, LoginRequestDTO } from '../types/auth.types';
import { parseLoginResponse } from '../validation/loginResponse';

export const AUTH_ENDPOINTS = {
  login: '/v1/auth/login',
} as const;

export interface LoginParams {
  identifier: string;
  password: string;
  rememberMe: boolean;
}

/**
 * Serviço de autenticação. Única porta de saída da feature para o backend.
 *
 * Não há autenticação simulada: sem `VITE_API_BASE_URL` a chamada falha com
 * `ApiError('not_configured')`, tratado pela interface. Nenhuma credencial é
 * persistida no navegador — a senha existe apenas em memória durante o envio.
 */
export const authService = {
  async login({ identifier, password, rememberMe }: LoginParams, signal?: AbortSignal): Promise<AuthSession> {
    const payload: LoginRequestDTO = { username: identifier, password, rememberMe };
    return request(AUTH_ENDPOINTS.login, {
      method: 'POST',
      body: payload,
      signal,
      parse: parseLoginResponse,
    });
  },
};
