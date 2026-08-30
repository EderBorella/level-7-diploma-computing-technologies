import type { SelectHTMLAttributes } from 'react';
import { Icon } from '../Icon/Icon';
import styles from './Select.module.css';

export type SelectOption = { value: string; label: string; disabled?: boolean };

export type SelectProps = {
  /** Required. A placeholder option is not a label. */
  label: string;
  /** Required, so the label can be tied to the field with `htmlFor`. */
  id: string;
  options: SelectOption[];
  /** Shown as a disabled first option when nothing is chosen yet. */
  placeholder?: string;
  hint?: string;
  error?: string;
} & Omit<SelectHTMLAttributes<HTMLSelectElement>, 'id' | 'children'>;

/** A native single-choice dropdown with a real, visible label. */
export function Select({
  label,
  id,
  options,
  placeholder,
  hint,
  error,
  required,
  className,
  ...rest
}: SelectProps) {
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
      {/*
        * The chevron is drawn by the wrapper, not by the browser. Chrome paints
        * the native arrow hard against the border and ignores padding entirely,
        * so there is no way to give it room without replacing it.
        */}
      <span className={styles.control}>
        <select
          id={id}
          className={[styles.select, error ? styles.invalid : undefined].filter(Boolean).join(' ')}
          required={required}
          aria-describedby={describedBy}
          aria-invalid={error ? true : undefined}
          {...rest}
        >
          {placeholder ? (
            <option value="" disabled>
              {placeholder}
            </option>
          ) : null}
          {options.map(option => (
            <option key={option.value} value={option.value} disabled={option.disabled}>
              {option.label}
            </option>
          ))}
        </select>
      </span>
      {error ? (
        <span className={styles.error} id={errorId}>
          <Icon name="warning" size="sm" />
          {error}
        </span>
      ) : null}
    </div>
  );
}
