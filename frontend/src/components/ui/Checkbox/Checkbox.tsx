import { forwardRef, useId, type InputHTMLAttributes, type ReactNode } from 'react';
import { cx } from '@/lib/cx';
import styles from './Checkbox.module.css';

export interface CheckboxProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> {
  label: ReactNode;
  className?: string;
}

export const Checkbox = forwardRef<HTMLInputElement, CheckboxProps>(function Checkbox(
  { label, className, id: idProp, ...props },
  ref,
) {
  const autoId = useId();
  const id = idProp ?? `checkbox${autoId}`;

  return (
    <label htmlFor={id} className={cx(styles.root, className)}>
      <span className={styles.box}>
        <input ref={ref} id={id} type="checkbox" className={styles.input} {...props} />
        <span className={styles.indicator} aria-hidden="true">
          <svg viewBox="0 0 16 16" fill="none" className={styles.check}>
            <path d="M3.5 8.5 6.5 11.5 12.5 5" pathLength="1" />
          </svg>
        </span>
      </span>
      <span className={styles.label}>{label}</span>
    </label>
  );
});
