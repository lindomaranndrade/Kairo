import { describe, expect, it } from 'vitest';
import { firstInvalidField, validateLogin } from './loginValidation';

const base = { identifier: '', password: '', rememberMe: false };

describe('validateLogin', () => {
  it('exige identificador e senha', () => {
    const errors = validateLogin(base);
    expect(errors.identifier).toBeDefined();
    expect(errors.password).toBeDefined();
  });

  it('valida formato de e-mail quando há @', () => {
    expect(validateLogin({ ...base, identifier: 'ana@empresa', password: 'x' }).identifier).toMatch(/e-mail válido/);
    expect(validateLogin({ ...base, identifier: 'ana@empresa.com', password: 'x' })).toEqual({});
  });

  it('aceita nome de usuário e rejeita usuário curto ou com espaço', () => {
    expect(validateLogin({ ...base, identifier: 'ana.souza', password: 'x' })).toEqual({});
    expect(validateLogin({ ...base, identifier: 'an', password: 'x' }).identifier).toBeDefined();
    expect(validateLogin({ ...base, identifier: 'ana souza', password: 'x' }).identifier).toBeDefined();
  });

  it('ignora espaços nas extremidades do identificador', () => {
    expect(validateLogin({ ...base, identifier: '  ana@empresa.com  ', password: 'x' })).toEqual({});
  });
});

describe('firstInvalidField', () => {
  it('respeita a ordem visual dos campos', () => {
    expect(firstInvalidField({ identifier: 'a', password: 'b' })).toBe('identifier');
    expect(firstInvalidField({ password: 'b' })).toBe('password');
    expect(firstInvalidField({})).toBeUndefined();
  });
});
