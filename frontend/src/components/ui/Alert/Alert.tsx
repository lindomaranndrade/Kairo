import type { ReactNode } from 'react';
import { AlertCircleIcon, CloseIcon, InfoIcon } from '@/components/icons';
import { cx } from '@/lib/cx';
import styles from './Alert.module.css';

export type AlertTone = 'error' | 'warning' | 'info';

export interface AlertProps {
  id?: string;
  tone?: AlertTone;
  title: string;
  children?: ReactNode;
  onDismiss?: () => void;
  className?: string;
}

const toneIcon: Record<AlertTone, ReactNode> = {
  error: <AlertCircleIcon size={18} />,
  warning: <AlertCircleIcon size={18} />,
  info: <InfoIcon size={18} />,
};

export function Alert({ id, tone = 'error', title, children, onDismiss, className }: AlertProps) {
  return (
    <div
      id={id}
      className={cx(styles.alert, styles[tone], className)}
      role={tone === 'error' ? 'alert' : 'status'}
    >
      <span className={styles.icon}>{toneIcon[tone]}</span>
      <div className={styles.body}>
        <p className={styles.title}>{title}</p>
        {children && <div className={styles.description}>{children}</div>}
      </div>
      {onDismiss && (
        <button type="button" className={styles.dismiss} onClick={onDismiss} aria-label="Fechar aviso">
          <CloseIcon size={16} />
        </button>
      )}
    </div>
  );
}
