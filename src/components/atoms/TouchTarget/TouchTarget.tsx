import type { ReactNode } from 'react';
import styles from './TouchTarget.module.css';

export type TouchTargetSize = 'min' | 'comfortable';

export type TouchTargetProps = {
  /** `comfortable` is the larger size used on the driver screens. */
  size?: TouchTargetSize;
  /** Fill the available width rather than hugging the content. */
  block?: boolean;
  className?: string;
  children: ReactNode;
};

/**
 * Wraps a small control so the tappable area still meets the minimum, without
 * having to inflate the control itself.
 */
export function TouchTarget({ size = 'min', block = false, className, children }: TouchTargetProps) {
  const classes = [
    styles.touchTarget,
    size === 'comfortable' ? styles.comfortable : undefined,
    block ? styles.block : undefined,
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return <div className={classes}>{children}</div>;
}
