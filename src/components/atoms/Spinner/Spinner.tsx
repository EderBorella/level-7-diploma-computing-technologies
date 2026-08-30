import styles from './Spinner.module.css';

export type SpinnerSize = 'sm' | 'md' | 'lg';

export type SpinnerProps = {
  /** The visible wording. Keep it specific about what is loading. */
  label?: string;
  size?: SpinnerSize;
  className?: string;
};

/**
 * A busy indicator. It always carries visible wording and a live `status`
 * role, so the wait is announced rather than only spun at.
 */
export function Spinner({ label = 'Loading\u2026', size = 'md', className }: SpinnerProps) {
  const classes = [styles.spinner, styles[size], className].filter(Boolean).join(' ');

  return (
    <span className={classes} role="status">
      <span className={styles.dial} aria-hidden="true" />
      <span>{label}</span>
    </span>
  );
}
