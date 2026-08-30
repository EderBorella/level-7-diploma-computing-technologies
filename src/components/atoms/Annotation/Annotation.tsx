import type { ReactNode } from 'react';
import styles from './Annotation.module.css';

export type AnnotationProps = {
  /** Stretch across the container rather than sitting inline. */
  block?: boolean;
  className?: string;
  children: ReactNode;
};

/**
 * A note for reviewers, visible in wireframe mode only. Use it to explain the
 * intent behind a screen, the rule being applied, the state being shown -
 * without that commentary leaking into the prototype rendering.
 */
export function Annotation({ block = false, className, children }: AnnotationProps) {
  const classes = [styles.annotation, block ? styles.block : undefined, className]
    .filter(Boolean)
    .join(' ');

  return <span className={classes}>{children}</span>;
}
