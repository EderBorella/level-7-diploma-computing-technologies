import type { InputHTMLAttributes } from 'react';
import styles from './Radio.module.css';

export type RadioProps = {
  /** Required. Every option needs a real, visible label. */
  label: string;
  /** Required, so the label can be tied to the control with `htmlFor`. */
  id: string;
  /** Shared across the options in one group. */
  name: string;
  hint?: string;
} & Omit<InputHTMLAttributes<HTMLInputElement>, 'id' | 'type'>;

/**
 * One option in a group of mutually exclusive choices. Wrap a set of these in
 * a `fieldset` with a `legend` so the group itself is announced.
 */
export function Radio({ label, id, name, hint, className, disabled, ...rest }: RadioProps) {
  const hintId = hint ? `${id}-hint` : undefined;

  return (
    <div
      className={[styles.field, disabled ? styles.disabled : undefined, className]
        .filter(Boolean)
        .join(' ')}
    >
      <input
        id={id}
        name={name}
        type="radio"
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
