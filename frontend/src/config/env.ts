/**
 * Configuração de ambiente tipada e normalizada.
 * Apenas valores públicos: tudo que começa com VITE_ é embutido no bundle.
 */

function readString(value: string | undefined): string | undefined {
  const trimmed = value?.trim();
  return trimmed ? trimmed : undefined;
}

function readNumber(value: string | undefined, fallback: number): number {
  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
}

const apiBaseUrl = readString(import.meta.env.VITE_API_BASE_URL)?.replace(/\/+$/, '');

export const env = {
  /** URL base da API. `undefined` quando a integração ainda não foi configurada. */
  apiBaseUrl,
  apiTimeoutMs: readNumber(import.meta.env.VITE_API_TIMEOUT_MS, 15_000),
  /** Destino após o login. Sem valor, a confirmação de sucesso permanece na tela. */
  postLoginRedirect: readString(import.meta.env.VITE_POST_LOGIN_REDIRECT),
} as const;
