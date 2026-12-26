import { forwardRef, type ButtonHTMLAttributes, type MouseEvent, type ReactNode } from 'react';
import { cx } from '@/lib/cx';
import { Spinner } from '../Spinner';
import styles from './Button.module.css';

export type ButtonVariant = 'primary' | 'secondary' | 'ghost';
export type ButtonSize = 'md' | 'lg';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  /**
   * Exibe o indicador de progresso e bloqueia novas interações.
   * O botão continua focável (`aria-disabled`) para não perder o foco do teclado.
   */
  loading?: boolean;
  /** Texto exibido (e anunciado) durante o carregamento. */
  loadingText?: string;
  fullWidth?: boolean;
  leadingIcon?: ReactNode;
  trailingIcon?: ReactNode;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  {
    variant = 'primary',
    size = 'md',
    loading = false,
    loadingText,
    fullWidth = false,
    leadingIcon,
    trailingIcon,
    disabled,
    className,
    children,
    type = 'button',
    onClick,
    ...props
  },
  ref,
) {
  const handleClick = (event: MouseEvent<HTMLButtonElement>) => {
    if (loading) {
      // Bloqueia também o envio implícito de formulários enquanto carrega.
      event.preventDefault();
      return;
    }
    onClick?.(event);
  };

  return (
    <button
      ref={ref}
      type={type}
      className={cx(
        styles.button,
        styles[variant],
        styles[size],
        fullWidth && styles.fullWidth,
        className,
      )}
      {...props}
      disabled={disabled}
      aria-disabled={loading || undefined}
      aria-busy={loading || undefined}
      data-loading={loading ? '' : undefined}
      onClick={handleClick}
    >
      {loading ? (
        <span className={styles.content} key="loading">
          <Spinner size={18} />
          <span>{loadingText ?? children}</span>
        </span>
      ) : (
        <span className={styles.content} key="idle">
          {leadingIcon && <span className={styles.icon}>{leadingIcon}</span>}
          <span>{children}</span>
          {trailingIcon && <span className={cx(styles.icon, styles.trailing)}>{trailingIcon}</span>}
        </span>
      )}
    </button>
  );
});
