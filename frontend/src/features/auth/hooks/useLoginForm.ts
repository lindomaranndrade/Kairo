import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import { isApiError } from '@/services/http';
import { authService } from '../services/authService';
import type { AuthSession, LoginField, LoginFieldErrors, LoginFormValues } from '../types/auth.types';
import { resolveAuthError, type AuthErrorMessage } from '../utils/authErrorMessages';
import { firstInvalidField, validateLogin } from '../validation/loginValidation';

export type LoginStatus = 'idle' | 'submitting' | 'success';

interface UseLoginFormOptions {
  onSuccess?: (session: AuthSession) => void;
  /** Chamado com o primeiro campo inválido para que a UI mova o foco. */
  onInvalid?: (field: LoginField) => void;
  /** Chamado quando o backend recusa as credenciais. */
  onCredentialsRejected?: () => void;
}

const INITIAL_VALUES: LoginFormValues = { identifier: '', password: '', rememberMe: false };

/**
 * Estado e regras do formulário de login, isolados da apresentação.
 */
export function useLoginForm({ onSuccess, onInvalid, onCredentialsRejected }: UseLoginFormOptions = {}) {
  const [values, setValues] = useState<LoginFormValues>(INITIAL_VALUES);
  const [touched, setTouched] = useState<Partial<Record<LoginField, boolean>>>({});
  const [submitAttempted, setSubmitAttempted] = useState(false);
  const [status, setStatus] = useState<LoginStatus>('idle');
  const [formError, setFormError] = useState<AuthErrorMessage | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  // Trava síncrona: impede envios duplicados antes mesmo de o estado ser re-renderizado.
  const inFlightRef = useRef(false);

  useEffect(() => () => abortRef.current?.abort(), []);

  const validationErrors = useMemo(() => validateLogin(values), [values]);

  // Ao sair de um campo preenchido, valida o formato; campos vazios só geram erro na tentativa de envio.
  const showIdentifierError = submitAttempted || (touched.identifier && values.identifier.trim() !== '');
  const errors: LoginFieldErrors = {
    identifier: showIdentifierError ? validationErrors.identifier : undefined,
    password: submitAttempted ? validationErrors.password : undefined,
  };

  const setField = useCallback(<K extends keyof LoginFormValues>(field: K, value: LoginFormValues[K]) => {
    setValues((current) => ({ ...current, [field]: value }));
    setFormError((current) => (current?.persistent ? current : null));
  }, []);

  const handleBlur = useCallback((field: LoginField) => {
    setTouched((current) => (current[field] ? current : { ...current, [field]: true }));
  }, []);

  const dismissError = useCallback(() => setFormError(null), []);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (inFlightRef.current) return;

    setSubmitAttempted(true);
    const invalidField = firstInvalidField(validationErrors);
    if (invalidField) {
      onInvalid?.(invalidField);
      return;
    }

    inFlightRef.current = true;
    setStatus('submitting');
    setFormError(null);
    const controller = new AbortController();
    abortRef.current = controller;

    try {
      const session = await authService.login(
        {
          identifier: values.identifier.trim(),
          password: values.password,
          rememberMe: values.rememberMe,
        },
        controller.signal,
      );
      // Em caso de sucesso a trava permanece ativa até a navegação.
      setStatus('success');
      onSuccess?.(session);
    } catch (error) {
      inFlightRef.current = false;
      if (isApiError(error) && error.kind === 'aborted') return;
      if (import.meta.env.DEV) console.error('[auth] Falha no login:', error);

      const message = resolveAuthError(error);
      setStatus('idle');
      setFormError(message);
      if (message.reason === 'invalid_credentials') {
        setValues((current) => ({ ...current, password: '' }));
        setSubmitAttempted(false);
        onCredentialsRejected?.();
      }
    } finally {
      if (abortRef.current === controller) abortRef.current = null;
    }
  };

  return {
    values,
    errors,
    status,
    formError,
    isBusy: status !== 'idle',
    setField,
    handleBlur,
    handleSubmit,
    dismissError,
  };
}
