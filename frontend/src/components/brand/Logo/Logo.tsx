import { useId } from 'react';
import { brand } from '@/config/brand';
import { cx } from '@/lib/cx';
import styles from './Logo.module.css';

export interface LogoProps {
  /** `inverse` para fundos escuros. */
  variant?: 'default' | 'inverse';
  /** Altura do símbolo em px. */
  size?: number;
  showWordmark?: boolean;
  className?: string;
}

export function Logo({ variant = 'default', size = 32, showWordmark = true, className }: LogoProps) {
  const sheenId = `kairo-sheen${useId().replace(/[^a-zA-Z0-9_-]/g, '')}`;

  return (
    <span className={cx(styles.logo, styles[variant], className)}>
      <svg
        className={styles.mark}
        width={size}
        height={size}
        viewBox="0 0 32 32"
        fill="none"
        aria-hidden={showWordmark ? true : undefined}
        role={showWordmark ? undefined : 'img'}
        aria-label={showWordmark ? undefined : brand.name}
      >
        <rect width="32" height="32" rx="9" className={styles.markBg} />
        <rect width="32" height="32" rx="9" fill={`url(#${sheenId})`} />
        <path d="M11 9.5v13" className={styles.stem} strokeWidth="3" strokeLinecap="round" />
        <path
          d="M21.5 9.5 15 16l6.5 6.5"
          className={styles.chevron}
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <defs>
          <linearGradient id={sheenId} x1="0" y1="0" x2="32" y2="32">
            <stop stopColor="#fff" stopOpacity="0.16" />
            <stop offset="0.6" stopColor="#fff" stopOpacity="0" />
          </linearGradient>
        </defs>
      </svg>
      {showWordmark && <span className={styles.wordmark}>{brand.name}</span>}
    </span>
  );
}
