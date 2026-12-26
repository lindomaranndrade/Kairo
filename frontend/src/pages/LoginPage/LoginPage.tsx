import { useCallback, useEffect, useRef } from 'react';
import { env } from '@/config/env';
import { BrandPanel, LoginForm, type AuthSession } from '@/features/auth';
import { AuthLayout } from '@/components/layout/AuthLayout';

/** Tempo para a confirmação de sucesso ficar visível antes de navegar. */
const REDIRECT_DELAY_MS = 2400;

export function LoginPage() {
  const redirectTimer = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(redirectTimer.current), []);

  // A sessão fica no cookie HttpOnly emitido pelo backend; aqui apenas navegamos.
  const handleAuthenticated = useCallback((_session: AuthSession) => {
    const target = env.postLoginRedirect;
    if (!target) return; // Sem área logada configurada: a confirmação permanece na tela.
    redirectTimer.current = window.setTimeout(() => window.location.assign(target), REDIRECT_DELAY_MS);
  }, []);

  return (
    <AuthLayout aside={<BrandPanel />}>
      <LoginForm onAuthenticated={handleAuthenticated} />
    </AuthLayout>
  );
}
