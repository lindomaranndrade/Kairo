import { describe, expect, it } from 'vitest';
import { parseLoginResponse } from './loginResponse';

const validUser = { id: 'u-1', name: 'Ana', email: 'ana@empresa.com', roles: ['ADMIN'] };

describe('parseLoginResponse', () => {
  it('aceita o contrato e descarta campos desconhecidos', () => {
    const result = parseLoginResponse({
      user: { ...validUser, passwordHash: 'nunca-deveria-vir' },
      expiresAt: '2026-12-31T23:59:59Z',
      token: 'ignorado',
    });

    expect(result).toEqual({ user: validUser, expiresAt: '2026-12-31T23:59:59Z' });
  });

  it('aceita resposta sem expiresAt', () => {
    expect(parseLoginResponse({ user: validUser })).toEqual({ user: validUser });
  });

  it.each([
    ['corpo nulo', null],
    ['texto (ex.: index.html)', '<!doctype html>'],
    ['array', []],
    ['sem user', {}],
    ['user sem id', { user: { ...validUser, id: '' } }],
    ['roles inválido', { user: { ...validUser, roles: 'ADMIN' } }],
    ['expiresAt inválido', { user: validUser, expiresAt: 'amanhã' }],
  ])('rejeita %s', (_label, body) => {
    expect(() => parseLoginResponse(body)).toThrow(TypeError);
  });
});
