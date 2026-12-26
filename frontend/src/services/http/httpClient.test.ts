import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { env } from '@/config/env';
import { ApiError } from './ApiError';
import { request } from './httpClient';

vi.mock('@/config/env', () => ({
  env: { apiBaseUrl: 'https://api.test', apiTimeoutMs: 1000, postLoginRedirect: '/app' },
}));

const mutableEnv = env as { apiBaseUrl?: string };

function jsonResponse(body: unknown, init: ResponseInit = {}, contentType = 'application/json') {
  return new Response(JSON.stringify(body), {
    status: 200,
    ...init,
    headers: { 'Content-Type': contentType, ...(init.headers as Record<string, string>) },
  });
}

async function captureError(promise: Promise<unknown>): Promise<ApiError> {
  try {
    await promise;
  } catch (error) {
    if (error instanceof ApiError) return error;
    throw error;
  }
  throw new Error('Expected request to fail');
}

const fetchMock = vi.fn<typeof fetch>();

beforeEach(() => {
  mutableEnv.apiBaseUrl = 'https://api.test';
  vi.stubGlobal('fetch', fetchMock);
});

afterEach(() => {
  fetchMock.mockReset();
  document.cookie = 'XSRF-TOKEN=; expires=Thu, 01 Jan 1970 00:00:00 GMT';
});

describe('request', () => {
  it('falha com not_configured sem URL base e sem chamar a rede', async () => {
    mutableEnv.apiBaseUrl = undefined;
    const error = await captureError(request('/x'));
    expect(error.kind).toBe('not_configured');
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('envia JSON, cookies e o token CSRF quando existir', async () => {
    document.cookie = 'XSRF-TOKEN=abc%20123';
    fetchMock.mockResolvedValue(jsonResponse({ ok: true }));

    await request('/login', { method: 'POST', body: { a: 1 }, parse: (d) => d });

    const [url, init] = fetchMock.mock.calls[0];
    const headers = init?.headers as Record<string, string>;
    expect(url).toBe('https://api.test/login');
    expect(init?.credentials).toBe('include');
    expect(init?.body).toBe('{"a":1}');
    expect(headers['Content-Type']).toBe('application/json');
    expect(headers['X-XSRF-TOKEN']).toBe('abc 123');
  });

  it('retorna o corpo validado pelo parser', async () => {
    fetchMock.mockResolvedValue(jsonResponse({ value: 42 }));
    const result = await request('/x', { parse: (data) => (data as { value: number }).value });
    expect(result).toBe(42);
  });

  it('rejeita resposta 2xx que não é JSON (ex.: index.html da hospedagem)', async () => {
    fetchMock.mockResolvedValue(new Response('<!doctype html>', { status: 200, headers: { 'Content-Type': 'text/html' } }));
    const error = await captureError(request('/x', { parse: (d) => d }));
    expect(error.kind).toBe('invalid_response');
  });

  it('rejeita resposta 2xx fora do contrato', async () => {
    fetchMock.mockResolvedValue(jsonResponse({ unexpected: true }));
    const error = await captureError(
      request('/x', {
        parse: () => {
          throw new TypeError('bad shape');
        },
      }),
    );
    expect(error.kind).toBe('invalid_response');
    expect(error.cause).toBeInstanceOf(TypeError);
  });

  it('converte status de erro em ApiError com ProblemDetail e Retry-After', async () => {
    fetchMock.mockResolvedValue(
      jsonResponse({ status: 429, code: 'AUTH_RATE_LIMITED' }, { status: 429, headers: { 'Retry-After': '30' } }, 'application/problem+json'),
    );
    const error = await captureError(request('/x'));
    expect(error.kind).toBe('http');
    expect(error.status).toBe(429);
    expect(error.problem?.code).toBe('AUTH_RATE_LIMITED');
    expect(error.retryAfterSeconds).toBe(30);
  });

  it('descarta corpo de erro que não é um objeto', async () => {
    fetchMock.mockResolvedValue(jsonResponse('texto solto', { status: 500 }));
    const error = await captureError(request('/x'));
    expect(error.problem).toBeUndefined();
  });

  it('classifica falha de rede', async () => {
    fetchMock.mockRejectedValue(new TypeError('Failed to fetch'));
    const error = await captureError(request('/x'));
    expect(error.kind).toBe('network');
  });

  it('classifica tempo limite', async () => {
    fetchMock.mockImplementation(
      (_url, init) =>
        new Promise((_resolve, reject) => {
          init?.signal?.addEventListener('abort', () => reject(new DOMException('aborted', 'AbortError')));
        }),
    );
    const error = await captureError(request('/x', { timeoutMs: 10 }));
    expect(error.kind).toBe('timeout');
  });

  it('respeita cancelamento do chamador, inclusive antes de iniciar', async () => {
    const controller = new AbortController();
    controller.abort();
    const error = await captureError(request('/x', { signal: controller.signal }));
    expect(error.kind).toBe('aborted');
    expect(fetchMock).not.toHaveBeenCalled();
  });
});
