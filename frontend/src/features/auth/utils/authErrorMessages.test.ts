import { describe, expect, it } from 'vitest';
import { ApiError } from '@/services/http';
import { classifyAuthError, resolveAuthError } from './authErrorMessages';

const http = (status: number, problem?: Record<string, unknown>, retryAfterSeconds?: number) =>
  new ApiError('http', 'fail', { status, problem, retryAfterSeconds });

describe('classifyAuthError', () => {
  it.each([
    [400, 'invalid_request'],
    [422, 'invalid_request'],
    [401, 'invalid_credentials'],
    [403, 'forbidden'],
    [404, 'service_unavailable'],
    [405, 'service_unavailable'],
    [423, 'locked'],
    [429, 'rate_limited'],
    [500, 'service_unavailable'],
    [503, 'service_unavailable'],
    [418, 'unknown'],
  ])('status %i → %s', (status, reason) => {
    expect(classifyAuthError(http(status))).toBe(reason);
  });

  it('prioriza códigos conhecidos do ProblemDetail', () => {
    expect(classifyAuthError(http(403, { code: 'AUTH_ACCOUNT_LOCKED' }))).toBe('locked');
  });

  it('ignora códigos desconhecidos e usa o status', () => {
    expect(classifyAuthError(http(401, { code: 'SOMETHING_ELSE' }))).toBe('invalid_credentials');
    expect(classifyAuthError(http(401, { code: 'toString' }))).toBe('invalid_credentials');
  });

  it('classifica falhas de transporte', () => {
    expect(classifyAuthError(new ApiError('network', 'x'))).toBe('network');
    expect(classifyAuthError(new ApiError('timeout', 'x'))).toBe('timeout');
    expect(classifyAuthError(new ApiError('invalid_response', 'x'))).toBe('invalid_response');
    expect(classifyAuthError(new Error('boom'))).toBe('unknown');
  });
});

describe('resolveAuthError', () => {
  it('nunca exibe textos vindos do servidor', () => {
    const leaky = { title: 'SQLException at UserRepo', detail: 'Usuário ana@empresa.com não existe' };
    for (const status of [400, 401, 403, 423, 500]) {
      const message = resolveAuthError(http(status, leaky));
      expect(message.title).not.toContain('SQLException');
      expect(message.description).not.toContain('ana@empresa.com');
    }
  });

  it('usa Retry-After para orientar o usuário', () => {
    expect(resolveAuthError(http(429, undefined, 30)).description).toContain('30 segundos');
    expect(resolveAuthError(http(429, undefined, 120)).description).toContain('2 minutos');
  });

  it('mostra orientação de configuração só em desenvolvimento', () => {
    const error = new ApiError('not_configured', 'x');

    const dev = resolveAuthError(error, { includeSetupHints: true });
    expect(dev.description).toContain('VITE_API_BASE_URL');
    expect(dev.persistent).toBe(true);

    const prod = resolveAuthError(error, { includeSetupHints: false });
    expect(prod.description).not.toContain('VITE_');
    expect(prod.title).toBe('Serviço de autenticação indisponível');
  });
});
