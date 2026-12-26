import type { ReactNode } from 'react';
import { Logo } from '@/components/brand/Logo';
import { HelpCircleIcon } from '@/components/icons';
import { brand } from '@/config/brand';
import { AuthFooter } from './AuthFooter';
import styles from './AuthLayout.module.css';

export interface AuthLayoutProps {
  children: ReactNode;
  /** Conteúdo institucional exibido ao lado em telas largas. */
  aside?: ReactNode;
}

/** Estrutura compartilhada das telas de autenticação (login, recuperação, convite…). */
export function AuthLayout({ children, aside }: AuthLayoutProps) {
  return (
    <div className={styles.page}>
      <div className={styles.primary}>
        <header className={styles.header}>
          <a href={brand.links.home} className={styles.brandLink} aria-label={`${brand.name} — página inicial`}>
            <Logo />
          </a>
          {brand.links.help && (
            <a href={brand.links.help} className={styles.help}>
              <HelpCircleIcon size={16} />
              <span>Central de ajuda</span>
            </a>
          )}
        </header>

        <main className={styles.main}>
          <div className={styles.content}>{children}</div>
        </main>

        <AuthFooter />
      </div>

      {aside && (
        <aside className={styles.aside} aria-label={`Sobre a ${brand.name}`}>
          {aside}
        </aside>
      )}
    </div>
  );
}
