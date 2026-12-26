import { forwardRef, useState, type KeyboardEvent, type FocusEvent } from 'react';
import { CapsLockIcon, EyeIcon, EyeOffIcon, LockIcon } from '@/components/icons';
import { TextField, type TextFieldProps } from '../TextField';
import styles from './PasswordField.module.css';

export type PasswordFieldProps = Omit<TextFieldProps, 'type' | 'trailingSlot' | 'leadingIcon'>;

/**
 * Campo de senha com alternância de visibilidade e aviso de Caps Lock.
 * O valor nunca é persistido: o estado pertence a quem consome o componente.
 */
export const PasswordField = forwardRef<HTMLInputElement, PasswordFieldProps>(function PasswordField(
  { onKeyDown, onKeyUp, onBlur, hint, hintTone, disabled, ...props },
  ref,
) {
  const [isVisible, setIsVisible] = useState(false);
  const [isCapsLockOn, setIsCapsLockOn] = useState(false);

  const detectCapsLock = (event: KeyboardEvent<HTMLInputElement>) => {
    if (typeof event.getModifierState === 'function') {
      setIsCapsLockOn(event.getModifierState('CapsLock'));
    }
  };

  const handleBlur = (event: FocusEvent<HTMLInputElement>) => {
    setIsCapsLockOn(false);
    onBlur?.(event);
  };

  return (
    <>
      <TextField
        ref={ref}
        type={isVisible ? 'text' : 'password'}
        autoCapitalize="none"
        autoCorrect="off"
        spellCheck={false}
        disabled={disabled}
        leadingIcon={<LockIcon size={18} />}
        hint={
          isCapsLockOn ? (
            <>
              <CapsLockIcon size={14} strokeWidth={2} />
              <span>Caps Lock está ativado</span>
            </>
          ) : (
            hint
          )
        }
        hintTone={isCapsLockOn ? 'warning' : hintTone}
        onKeyDown={(event) => {
          detectCapsLock(event);
          onKeyDown?.(event);
        }}
        onKeyUp={(event) => {
          detectCapsLock(event);
          onKeyUp?.(event);
        }}
        onBlur={handleBlur}
        trailingSlot={
          <button
            type="button"
            className={styles.toggle}
            onClick={() => setIsVisible((visible) => !visible)}
            // Mantém o foco no input ao clicar com o mouse; teclado continua acessível.
            onMouseDown={(event) => event.preventDefault()}
            // Rótulo fixo + aria-pressed: o leitor de tela anuncia "Mostrar senha, pressionado/não pressionado".
            aria-label="Mostrar senha"
            aria-pressed={isVisible}
            disabled={disabled}
          >
            <span className={styles.icons} data-visible={isVisible ? '' : undefined}>
              <EyeIcon size={18} className={styles.eye} />
              <EyeOffIcon size={18} className={styles.eyeOff} />
            </span>
          </button>
        }
        {...props}
      />
      {/* Região viva sempre presente: anuncia a mudança do Caps Lock sem depender do foco. */}
      <span className="sr-only" role="status" aria-live="polite">
        {isCapsLockOn ? 'Caps Lock está ativado' : ''}
      </span>
    </>
  );
});
