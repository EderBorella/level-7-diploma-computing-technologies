import styles from './Divider.module.css';

export type DividerOrientation = 'horizontal' | 'vertical';
export type DividerSpacing = 'none' | 'sm' | 'md' | 'lg';

const spacingClass: Record<DividerSpacing, string | undefined> = {
  none: undefined,
  sm: styles.spacedSm,
  md: styles.spacedMd,
  lg: styles.spacedLg,
};

export type DividerProps = {
  orientation?: DividerOrientation;
  spacing?: DividerSpacing;
  className?: string;
};

/**
 * A purely decorative rule between blocks of content. It is hidden from
 * assistive technology, because the structure it hints at is already carried
 * by headings and landmarks.
 */
export function Divider({ orientation = 'horizontal', spacing = 'md', className }: DividerProps) {
  const classes = [
    styles.divider,
    orientation === 'vertical' ? styles.vertical : styles.horizontal,
    orientation === 'horizontal' ? spacingClass[spacing] : undefined,
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return <div className={classes} role="presentation" aria-hidden="true" />;
}
