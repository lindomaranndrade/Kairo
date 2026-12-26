/**
 * Contratos de comunicação compartilhados com a API REST (Spring Boot).
 * Tipos específicos de uma funcionalidade ficam em `features/<nome>/types`.
 */

/**
 * Corpo de erro no formato RFC 7807 / RFC 9457 (Problem Details),
 * padrão do Spring Boot 3+ (`ProblemDetail` / `spring.mvc.problemdetails.enabled`).
 */
export interface ProblemDetail {
  type?: string;
  title?: string;
  status?: number;
  detail?: string;
  instance?: string;
  /** Código de erro de negócio opcional, ex.: "AUTH_INVALID_CREDENTIALS". */
  code?: string;
  /** Erros de validação por campo (Bean Validation). */
  errors?: Record<string, string>;
  [extension: string]: unknown;
}
