import styles from './PlaceholderBox.module.css';

export type PlaceholderBoxSize = 'sm' | 'md' | 'lg' | 'square';

export type PlaceholderBoxProps = {
  /** What would sit here in the real system. Shown, and announced. */
  label?: string;
  size?: PlaceholderBoxSize;
  className?: string;
};

/**
 * A crossed box standing in for imagery the prototype does not carry -
 * delivery photographs, signature captures, map tiles. It is deliberately
 * obvious, so nobody mistakes it for a rendering fault.
 */
export function PlaceholderBox({
  label = 'Image placeholder',
  size = 'md',
  className,
}: PlaceholderBoxProps) {
  const classes = [styles.placeholder, styles[size], className].filter(Boolean).join(' ');

  return (
    <div className={classes} role="img" aria-label={label}>
      <span className={styles.label}>{label}</span>
    </div>
  );
}
