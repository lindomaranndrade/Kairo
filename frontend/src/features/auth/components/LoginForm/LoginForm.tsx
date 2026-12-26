import { useId, useRef, useState, type FormEvent } from 'react';
import { ArrowRightIcon, AtSignIcon } from '@/components/icons';
import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { Checkbox } from '@/components/ui/Checkbox';
import { PasswordField } from '@/components/ui/PasswordField';
import { TextField } from '@/components/ui/TextField';
import { brand } from '@/config/brand';
import { cx } from '@/lib/cx';
import { stagger } from '@/lib/motion';
import motion from '@/styles/motion.module.css';
import { useLoginForm } from '../../hooks/useLoginForm';
import { LoginSuccess } from '../LoginSuccess';
import type { AuthSession } from '../../types/auth.types';
import styles from './LoginForm.module.css';

export interface LoginFormProps {
  onAuthenticated?: (session: AuthSession) => void;
  /**
   * Endereço da página de recuperação de senha. Sem ele, o link exibe
   * a orientação de procurar o administrador da organização.
   */
  forgotPasswordHref?: string;
}

export function LoginForm({
  onAuthenticated,
  forgotPasswordHref = brand.links.forgotPassword,
}: LoginFormProps) {
  const identifierRef = useRef<HTMLInputElement>(null);
  const passwordRef = useRef<HTMLInputElement>(null);
  const recoveryNoticeId = useId();
  const [showRecoveryNotice, setShowRecoveryNotice] = useState(false);

  const { values, errors, status, formError, isBusy, setField, handleBlur, handleSubmit, dismissError } =
    useLoginForm({
      onSuccess: onAuthenticated,
      onInvalid: (field) => (field === 'identifier' ? identifierRef : passwordRef).current?.focus(),
      onCredentialsRejected: () => passwordRef.current?.focus(),
    });

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    setShowRecoveryNotice(false);
    void handleSubmit(event);
  };

  if (status === 'success') {
    return <LoginSuccess />;
  }

  return (
    <div className={styles.root}>
      <header className={styles.header}>
        <h1 className={cx(styles.title, motion.reveal)} style={stagger(0)}>
          Bem-vindo de volta
        </h1>
        <p className={cx(styles.subtitle, motion.reveal)} style={stagger(1)}>
          Entre na sua conta para acompanhar indicadores, equipes e operações em tempo real.
        </p>
      </header>

      <form className={styles.form} onSubmit={onSubmit} noValidate aria-busy={isBusy || undefined}>
        {formError && (
          <Alert tone={formError.tone} title={formError.title} onDismiss={dismissError}>
            {formError.description}
          </Alert>
        )}

        {showRecoveryNotice && !formError && (
          <Alert
            id={recoveryNoticeId}
            tone="info"
            title="Redefinição de senha"
            onDismiss={() => setShowRecoveryNotice(false)}
          >
            Solicite a redefinição da sua senha ao administrador da sua organização.
          </Alert>
        )}

        <div className={motion.reveal} style={stagger(2)}>
          <TextField
            ref={identifierRef}
            label="E-mail ou usuário"
            name="username"
            type="text"
            inputMode="email"
            autoComplete="username"
            autoCapitalize="none"
            autoCorrect="off"
            spellCheck={false}
            placeholder="nome@empresa.com"
            leadingIcon={<AtSignIcon size={18} />}
            value={values.identifier}
            onChange={(event) => setField('identifier', event.target.value)}
            onBlur={() => handleBlur('identifier')}
            error={errors.identifier}
            readOnly={isBusy}
            required
          />
        </div>

        <div className={motion.reveal} style={stagger(3)}>
          <PasswordField
            ref={passwordRef}
            label="Senha"
            name="password"
            autoComplete="current-password"
            placeholder="Digite sua senha"
            value={values.password}
            onChange={(event) => setField('password', event.target.value)}
            onBlur={() => handleBlur('password')}
            error={errors.password}
            readOnly={isBusy}
            required
          />
        </div>

        <div className={cx(styles.options, motion.reveal)} style={stagger(4)}>
          <Checkbox
            label="Lembrar de mim"
            name="rememberMe"
            checked={values.rememberMe}
            onChange={(event) => setField('rememberMe', event.target.checked)}
            disabled={isBusy}
          />
          {forgotPasswordHref ? (
            <a className={styles.link} href={forgotPasswordHref}>
              Esqueci minha senha
            </a>
          ) : (
            <button
              type="button"
              className={styles.link}
              onClick={() => setShowRecoveryNotice((visible) => !visible)}
              aria-expanded={showRecoveryNotice}
              aria-controls={showRecoveryNotice ? recoveryNoticeId : undefined}
            >
              Esqueci minha senha
            </button>
          )}
        </div>

        <div className={cx(styles.submit, motion.reveal)} style={stagger(5)}>
          <Button
            type="submit"
            size="lg"
            fullWidth
            loading={isBusy}
            loadingText="Autenticando…"
            trailingIcon={<ArrowRightIcon size={18} />}
          >
            Entrar
          </Button>
        </div>
      </form>

      <p className={cx(styles.footnote, motion.reveal)} style={stagger(6)}>
        Ainda não tem acesso? Solicite um convite ao administrador da sua organização.
      </p>
    </div>
  );
}
