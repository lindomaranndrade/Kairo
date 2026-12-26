import { forwardRef, useId, type InputHTMLAttributes, type ReactNode } from 'react';
import { AlertCircleIcon } from '@/components/icons';
import { cx } from '@/lib/cx';
import styles from './TextField.module.css';

export type HintTone = 'neutral' | 'warning';

export interface TextFieldProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'size'> {
  label: string;
  /** Texto de apoio exibido abaixo do campo quando não há erro. */
  hint?: ReactNode;
  hintTone?: HintTone;
  /** Mensagem de erro; quando presente, marca o campo como inválido. */
  error?: string;
  leadingIcon?: ReactNode;
  /** Elemento interativo à direita do input (ex.: botão de visibilidade). */
  trailingSlot?: ReactNode;
  /** Conteúdo alinhado à direita do rótulo (ex.: link auxiliar). */
  labelAside?: ReactNode;
  className?: string;
}

export const TextField = forwardRef<HTMLInputElement, TextFieldProps>(function TextField(
  {
    label,
    hint,
    hintTone = 'neutral',
    error,
    leadingIcon,
    trailingSlot,
    labelAside,
    className,
    id: idProp,
    'aria-describedby': ariaDescribedBy,
    ...inputProps
  },
  ref,
) {
  const autoId = useId();
  const id = idProp ?? `field${autoId}`;
  const messageId = `${id}-message`;
  const hasMessage = Boolean(error || hint);

  const describedBy = [hasMessage ? messageId : undefined, ariaDescribedBy].filter(Boolean).join(' ');

  return (
    <div className={cx(styles.field, className)}>
      <div className={styles.labelRow}>
        <label htmlFor={id} className={styles.label}>
          {label}
        </label>
        {labelAside}
      </div>

      <div
        className={styles.control}
        data-invalid={error ? '' : undefined}
        data-has-leading={leadingIcon ? '' : undefined}
        data-readonly={inputProps.readOnly ? '' : undefined}
        data-disabled={inputProps.disabled ? '' : undefined}
      >
        {leadingIcon && (
          <span className={styles.leading} aria-hidden="true">
            {leadingIcon}
          </span>
        )}
        <input
          ref={ref}
          id={id}
          className={styles.input}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy || undefined}
          {...inputProps}
        />
        {trailingSlot && <span className={styles.trailing}>{trailingSlot}</span>}
      </div>

      {error ? (
        <p id={messageId} className={cx(styles.message, styles.error)} key="error">
          <AlertCircleIcon size={14} strokeWidth={2} />
          <span>{error}</span>
        </p>
      ) : hint ? (
        <p
          id={messageId}
          className={cx(styles.message, hintTone === 'warning' ? styles.warning : styles.hint)}
          key={`hint-${hintTone}`}
        >
          {hint}
        </p>
      ) : null}
    </div>
  );
});
