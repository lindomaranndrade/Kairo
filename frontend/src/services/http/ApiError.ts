import type { ProblemDetail } from '@/types/api';

export type ApiErrorKind =
  /** A URL da API não foi configurada (VITE_API_BASE_URL). */
  | 'not_configured'
  /** Falha de rede, DNS, CORS ou servidor indisponível. */
  | 'network'
  /** Tempo limite excedido. */
  | 'timeout'
  /** Requisição cancelada pelo cliente. */
  | 'aborted'
  /** Resposta 2xx fora do contrato esperado (não JSON ou formato inválido). */
  | 'invalid_response'
  /** Resposta HTTP com status de erro. */
  | 'http';

interface ApiErrorOptions {
  status?: number;
  problem?: ProblemDetail;
  retryAfterSeconds?: number;
  cause?: unknown;
}

export class ApiError extends Error {
  readonly kind: ApiErrorKind;
  readonly status?: number;
  readonly problem?: ProblemDetail;
  readonly retryAfterSeconds?: number;

  constructor(kind: ApiErrorKind, message: string, options: ApiErrorOptions = {}) {
    super(message, { cause: options.cause });
    this.name = 'ApiError';
    this.kind = kind;
    this.status = options.status;
    this.problem = options.problem;
    this.retryAfterSeconds = options.retryAfterSeconds;
  }
}

export function isApiError(error: unknown): error is ApiError {
  return error instanceof ApiError;
}

/** Aceita apenas objetos JSON como Problem Details; qualquer outro corpo é descartado. */
export function toProblemDetail(data: unknown): ProblemDetail | undefined {
  return typeof data === 'object' && data !== null && !Array.isArray(data) ? (data as ProblemDetail) : undefined;
}
