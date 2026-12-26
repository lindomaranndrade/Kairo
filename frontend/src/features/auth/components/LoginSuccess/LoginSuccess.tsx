import { useEffect, useId, useRef } from 'react';
import styles from './LoginSuccess.module.css';

export interface LoginSuccessProps {
  title?: string;
  description?: string;
}

/** Confirmação exibida no lugar do formulário após uma autenticação bem-sucedida. */
export function LoginSuccess({
  title = 'Login realizado com sucesso!',
  description = 'Autenticação demonstrativa concluída.',
}: LoginSuccessProps) {
  const headingRef = useRef<HTMLHeadingElement>(null);
  const descriptionId = useId();

  // O formulário (e o botão focado) deixa de existir: leva o foco para a confirmação.
  useEffect(() => {
    headingRef.current?.focus();
  }, []);

  return (
    <div className={styles.root} role="status">
      <div className={styles.badgeWrap} aria-hidden="true">
        <span className={styles.halo} />
        <span className={styles.pulse} />
        <span className={styles.badge}>
          <svg viewBox="0 0 24 24" fill="none" className={styles.check}>
            <path d="m6.5 12.5 3.75 3.75L17.5 8.5" pathLength={1} />
          </svg>
        </span>
      </div>

      <h1 ref={headingRef} tabIndex={-1} className={styles.title} aria-describedby={descriptionId}>
        {title}
      </h1>
      <p id={descriptionId} className={styles.description}>
        {description}
      </p>
    </div>
  );
}
