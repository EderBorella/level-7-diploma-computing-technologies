import type { ReactNode } from 'react';
import { Icon } from '../../atoms';
import styles from './FormField.module.css';

/**
 * The wiring a control needs to be announced correctly. Spread it straight
 * onto your control: `<input {...aria} />`.
 */
export type FormFieldAria = {
  id: string;
  'aria-describedby': string | undefined;
  'aria-invalid': true | undefined;
  required: boolean | undefined;
};

export type FormFieldProps = {
  /** Ties the label, the hint and the error message to the control. */
  id: string;
  /** Required. Always visible: a placeholder is not a label. */
  label: string;
  /** Supporting guidance, announced with the control. */
  hint?: string;
  /** Validation message. Its presence marks the control invalid. */
  error?: string;
  required?: boolean;
  /**
   * `group` renders a fieldset and legend instead of a label, for anything
   * made of several controls, radios, tick boxes, a preset grid.
   */
  variant?: 'label' | 'group';
  className?: string;
  /**
   * Either plain content, or a function given the `id`, `aria-describedby`
   * and `aria-invalid` values to spread onto the control.
   */
  children: ReactNode | ((aria: FormFieldAria) => ReactNode);
};

/**
 * Wraps any control with a visible label, an optional hint and an optional
 * error, and joins the three together with `aria-describedby` so the guidance
 * is read out with the field rather than stranded beside it.
 */
export function FormField({
  id,
  label,
  hint,
  error,
  required,
  variant = 'label',
  className,
  children,
}: FormFieldProps) {
  const hintId = hint ? `${id}-hint` : undefined;
  const errorId = error ? `${id}-error` : undefined;
  const describedBy = [hintId, errorId].filter(Boolean).join(' ') || undefined;

  const aria: FormFieldAria = {
    id,
    'aria-describedby': describedBy,
    'aria-invalid': error ? true : undefined,
    required: required || undefined,
  };

  const body = typeof children === 'function' ? children(aria) : children;

  const marker = required ? (
    <span className={styles.required} aria-hidden="true">
      {' *'}
    </span>
  ) : null;

  const hintNode = hint ? (
    <span className={styles.hint} id={hintId}>
      {hint}
    </span>
  ) : null;

  const errorNode = error ? (
    <span className={styles.error} id={errorId}>
      <Icon name="warning" size="sm" />
      {error}
    </span>
  ) : null;

  if (variant === 'group') {
    return (
      <fieldset
        className={[styles.field, className].filter(Boolean).join(' ')}
        aria-describedby={describedBy}
        aria-invalid={error ? true : undefined}
      >
        <legend className={styles.legend}>
          {label}
          {marker}
        </legend>
        {hintNode}
        {body}
        {errorNode}
      </fieldset>
    );
  }

  return (
    <div className={[styles.field, className].filter(Boolean).join(' ')}>
      <label className={styles.label} htmlFor={id}>
        {label}
        {marker}
      </label>
      {hintNode}
      {body}
      {errorNode}
    </div>
  );
}
