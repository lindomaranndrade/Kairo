import { cx } from '@/lib/cx';
import styles from './Spinner.module.css';

export interface SpinnerProps {
  size?: number;
  className?: string;
}

/** Indicador de progresso decorativo; o estado deve ser anunciado pelo componente pai. */
export function Spinner({ size = 18, className }: SpinnerProps) {
  return (
    <svg
      className={cx(styles.spinner, className)}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      focusable="false"
    >
      <circle className={styles.track} cx="12" cy="12" r="9" strokeWidth="2.5" />
      <circle className={styles.arc} cx="12" cy="12" r="9" strokeWidth="2.5" pathLength="100" />
    </svg>
  );
}
