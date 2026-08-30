import type { ReactNode } from 'react';
import styles from './VisuallyHidden.module.css';

export type VisuallyHiddenProps = {
  /** Rendered element. Use `span` inline, `div` in block context. */
  as?: 'span' | 'div';
  id?: string;
  children: ReactNode;
};

/**
 * Text that only screen readers hear. Use it to give extra context that the
 * layout already makes obvious visually, never to hide something everyone
 * ought to be able to read.
 */
export function VisuallyHidden({ as = 'span', id, children }: VisuallyHiddenProps) {
  const Tag = as;
  return (
    <Tag id={id} className={styles.visuallyHidden}>
      {children}
    </Tag>
  );
}
