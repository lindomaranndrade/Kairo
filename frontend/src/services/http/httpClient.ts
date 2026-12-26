import { env } from '@/config/env';
import { ApiError, toProblemDetail } from './ApiError';

type HttpMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';

/**
 * Converte o corpo desconhecido da resposta no tipo esperado.
 * Deve lançar um erro quando o formato não corresponder ao contrato.
 */
export type ResponseParser<T> = (data: unknown) => T;

export interface RequestOptions<TResponse> {
  method?: HttpMethod;
  body?: unknown;
  signal?: AbortSignal;
  headers?: Record<string, string>;
  timeoutMs?: number;
  /**
   * Validação do corpo de sucesso. Quando informada, a resposta precisa ser JSON
   * e passar pelo parser; caso contrário a requisição falha com `invalid_response`.
   */
  parse?: ResponseParser<TResponse>;
}

const XSRF_COOKIE = 'XSRF-TOKEN';
const XSRF_HEADER = 'X-XSRF-TOKEN';

/**
 * Lê o token CSRF emitido pelo Spring Security (`CookieCsrfTokenRepository`).
 * O token não é armazenado pela aplicação: apenas repassado no cabeçalho.
 */
function readCsrfToken(): string | undefined {
  if (typeof document === 'undefined') return undefined;
  const match = document.cookie.split('; ').find((cookie) => cookie.startsWith(`${XSRF_COOKIE}=`));
  return match ? decodeURIComponent(match.slice(XSRF_COOKIE.length + 1)) : undefined;
}

function parseRetryAfter(header: string | null): number | undefined {
  if (!header) return undefined;
  const seconds = Number(header);
  if (Number.isFinite(seconds)) return Math.max(0, seconds);
  const date = Date.parse(header);
  return Number.isNaN(date) ? undefined : Math.max(0, Math.round((date - Date.now()) / 1000));
}

function isJson(response: Response): boolean {
  return /\bjson\b|\+json\b/i.test(response.headers.get('content-type') ?? '');
}

async function readJson(response: Response): Promise<{ ok: true; data: unknown } | { ok: false }> {
  if (response.status === 204 || !isJson(response)) return { ok: false };
  try {
    return { ok: true, data: await response.json() };
  } catch {
    return { ok: false };
  }
}

/**
 * Cliente HTTP mínimo sobre `fetch`.
 * - Envia cookies (`credentials: 'include'`) para sessões HttpOnly do Spring Security.
 * - Converte falhas em `ApiError` tipado.
 * - Valida respostas de sucesso quando um `parse` é informado.
 * - Aplica tempo limite e respeita cancelamento externo.
 */
export async function request<TResponse = void>(
  path: string,
  options: RequestOptions<TResponse> = {},
): Promise<TResponse> {
  const { method = 'GET', body, signal, headers = {}, timeoutMs = env.apiTimeoutMs, parse } = options;

  if (!env.apiBaseUrl) {
    throw new ApiError('not_configured', 'API base URL is not configured.');
  }
  if (signal?.aborted) {
    throw new ApiError('aborted', 'Request was aborted.');
  }

  const controller = new AbortController();
  let timedOut = false;
  const timeoutId = setTimeout(() => {
    timedOut = true;
    controller.abort();
  }, timeoutMs);
  const abortFromCaller = () => controller.abort();
  signal?.addEventListener('abort', abortFromCaller, { once: true });

  const requestHeaders: Record<string, string> = {
    Accept: 'application/json, application/problem+json',
    'X-Requested-With': 'XMLHttpRequest',
    ...headers,
  };
  if (body !== undefined) requestHeaders['Content-Type'] = 'application/json';
  const csrfToken = method !== 'GET' ? readCsrfToken() : undefined;
  if (csrfToken) requestHeaders[XSRF_HEADER] = csrfToken;

  let response: Response;
  try {
    response = await fetch(`${env.apiBaseUrl}${path}`, {
      method,
      headers: requestHeaders,
      body: body !== undefined ? JSON.stringify(body) : undefined,
      credentials: 'include',
      signal: controller.signal,
    });
  } catch (error) {
    if (timedOut) throw new ApiError('timeout', 'Request timed out.', { cause: error });
    if (signal?.aborted) throw new ApiError('aborted', 'Request was aborted.', { cause: error });
    throw new ApiError('network', 'Network request failed.', { cause: error });
  } finally {
    clearTimeout(timeoutId);
    signal?.removeEventListener('abort', abortFromCaller);
  }

  const json = await readJson(response);

  if (!response.ok) {
    throw new ApiError('http', `Request failed with status ${response.status}.`, {
      status: response.status,
      problem: json.ok ? toProblemDetail(json.data) : undefined,
      retryAfterSeconds: parseRetryAfter(response.headers.get('Retry-After')),
    });
  }

  if (!parse) return undefined as TResponse;

  if (!json.ok) {
    throw new ApiError('invalid_response', 'Expected a JSON response body.', { status: response.status });
  }
  try {
    return parse(json.data);
  } catch (error) {
    throw new ApiError('invalid_response', 'Response body does not match the expected contract.', {
      status: response.status,
      cause: error,
    });
  }
}
