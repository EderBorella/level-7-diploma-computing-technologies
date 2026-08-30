import type { InputHTMLAttributes } from 'react';
import styles from './Checkbox.module.css';

export type CheckboxProps = {
  /** Required. Every tick box needs a real, visible label. */
  label: string;
  /** Required, so the label can be tied to the box with `htmlFor`. */
  id: string;
  hint?: string;
} & Omit<InputHTMLAttributes<HTMLInputElement>, 'id' | 'type'>;

/** A single on/off choice, sized so it can be tapped in a vehicle. */
export function Checkbox({ label, id, hint, className, disabled, ...rest }: CheckboxProps) {
  const hintId = hint ? `${id}-hint` : undefined;

  return (
    <div
      className={[styles.field, disabled ? styles.disabled : undefined, className]
        .filter(Boolean)
        .join(' ')}
    >
      <input
        id={id}
        type="checkbox"
        className={styles.control}
        disabled={disabled}
        aria-describedby={hintId}
        {...rest}
      />
      <span className={styles.body}>
        <label className={styles.label} htmlFor={id}>
          {label}
        </label>
        {hint ? (
          <span className={styles.hint} id={hintId}>
            {hint}
          </span>
        ) : null}
      </span>
    </div>
  );
}
