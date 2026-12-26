import type { LoginFieldErrors, LoginFormValues } from '../types/auth.types';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const USERNAME_PATTERN = /^[a-zA-Z0-9._-]{3,64}$/;

/**
 * Validação de formato apenas — regras de senha e existência de conta
 * são responsabilidade do backend.
 */
export function validateLogin(values: LoginFormValues): LoginFieldErrors {
  const errors: LoginFieldErrors = {};
  const identifier = values.identifier.trim();

  if (!identifier) {
    errors.identifier = 'Informe seu e-mail ou nome de usuário.';
  } else if (identifier.includes('@')) {
    if (!EMAIL_PATTERN.test(identifier)) {
      errors.identifier = 'Digite um e-mail válido, como nome@empresa.com.';
    }
  } else if (!USERNAME_PATTERN.test(identifier)) {
    errors.identifier = 'Usuário deve ter ao menos 3 caracteres, sem espaços.';
  }

  if (!values.password) {
    errors.password = 'Informe sua senha.';
  }

  return errors;
}

export function firstInvalidField(errors: LoginFieldErrors) {
  if (errors.identifier) return 'identifier' as const;
  if (errors.password) return 'password' as const;
  return undefined;
}
