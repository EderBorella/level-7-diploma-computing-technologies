import type { TextareaHTMLAttributes } from 'react';
import { Icon } from '../Icon/Icon';
import styles from './Textarea.module.css';

export type TextareaProps = {
  /** Required. A placeholder is not a label. */
  label: string;
  /** Required, so the label can be tied to the field with `htmlFor`. */
  id: string;
  hint?: string;
  error?: string;
} & Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, 'id'>;

/** A multi-line field for delivery notes and exception detail. */
export function Textarea({
  label,
  id,
  hint,
  error,
  required,
  className,
  rows = 4,
  ...rest
}: TextareaProps) {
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
      <textarea
        id={id}
        rows={rows}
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
