import type { AuthenticatedUser, LoginResponseDTO } from '../types/auth.types';

type UnknownRecord = Record<string, unknown>;

function isRecord(value: unknown): value is UnknownRecord {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function requireString(source: UnknownRecord, key: string, path: string): string {
  const value = source[key];
  if (typeof value !== 'string' || value.trim() === '') {
    throw new TypeError(`Invalid login response: "${path}${key}" must be a non-empty string.`);
  }
  return value;
}

function parseUser(value: unknown): AuthenticatedUser {
  if (!isRecord(value)) throw new TypeError('Invalid login response: "user" must be an object.');

  const roles = value.roles;
  if (!Array.isArray(roles) || !roles.every((role) => typeof role === 'string')) {
    throw new TypeError('Invalid login response: "user.roles" must be an array of strings.');
  }

  return {
    id: requireString(value, 'id', 'user.'),
    name: requireString(value, 'name', 'user.'),
    email: requireString(value, 'email', 'user.'),
    roles: [...roles],
  };
}

/**
 * Valida o corpo de `POST /v1/auth/login` e devolve somente os campos conhecidos.
 * Qualquer divergência do contrato lança erro, convertido em `invalid_response` pelo cliente HTTP.
 */
export function parseLoginResponse(data: unknown): LoginResponseDTO {
  if (!isRecord(data)) throw new TypeError('Invalid login response: body must be an object.');

  const response: LoginResponseDTO = { user: parseUser(data.user) };

  if (data.expiresAt !== undefined) {
    if (typeof data.expiresAt !== 'string' || Number.isNaN(Date.parse(data.expiresAt))) {
      throw new TypeError('Invalid login response: "expiresAt" must be an ISO-8601 date.');
    }
    response.expiresAt = data.expiresAt;
  }

  return response;
}
