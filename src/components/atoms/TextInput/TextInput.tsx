import type { InputHTMLAttributes } from 'react';
import { Icon } from '../Icon/Icon';
import styles from './TextInput.module.css';

export type TextInputProps = {
  /** Required. A placeholder is not a label. */
  label: string;
  /** Required, so the label can be tied to the field with `htmlFor`. */
  id: string;
  /** Supporting guidance, announced with the field. */
  hint?: string;
  /** Validation message. Its presence marks the field invalid. */
  error?: string;
} & Omit<InputHTMLAttributes<HTMLInputElement>, 'id'>;

/** A single-line text field with a real, visible label. */
export function TextInput({
  label,
  id,
  hint,
  error,
  required,
  className,
  type = 'text',
  ...rest
}: TextInputProps) {
  const hintId = hint ? `${id}-hint` : undefined;
  const errorId = error ? `${id}-error` : undefined;
  const describedBy = [hintId, errorId].filter(Boolean).join(' ') || undefined;

  return (
    <div className={[styles.field, className].filter(Boolean).join(' ')}>
      <label className={styles.label} htmlFor={id}>
        {label}
        {required ? (
          <span className={styles.required} aria-hidden="true">
            {' *'}
          </span>
        ) : null}
      </label>
      {hint ? (
        <span className={styles.hint} id={hintId}>
          {hint}
        </span>
      ) : null}
      <input
        id={id}
        type={type}
        className={[styles.input, error ? styles.invalid : undefined].filter(Boolean).join(' ')}
        required={required}
        aria-describedby={describedBy}
        aria-invalid={error ? true : undefined}
        {...rest}
      />
      {error ? (
        <span className={styles.error} id={errorId}>
          <Icon name="warning" size="sm" />
          {error}
        </span>
      ) : null}
    </div>
  );
}
