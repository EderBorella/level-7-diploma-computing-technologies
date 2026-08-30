import type { ReactNode } from 'react';
import styles from './Heading.module.css';

export type HeadingLevel = 1 | 2 | 3 | 4;
export type HeadingSize = 'lg' | 'xl' | '2xl' | '3xl';

const sizeClass: Record<HeadingSize, string> = {
  lg: styles.sizeLg,
  xl: styles.sizeXl,
  '2xl': styles.sizeXxl,
  '3xl': styles.sizeXxxl,
};

/** Each level has a sensible default size, which `size` may override. */
const defaultSize: Record<HeadingLevel, HeadingSize> = {
  1: '3xl',
  2: '2xl',
  3: 'xl',
  4: 'lg',
};

export type HeadingProps = {
  /** The document outline level. Pick this for structure, not for size. */
  level: HeadingLevel;
  /** Override the visual size without disturbing the outline. */
  size?: HeadingSize;
  id?: string;
  className?: string;
  children: ReactNode;
};

/**
 * A section heading. Level drives the document outline; size is purely
 * visual, so a page can keep a correct outline without shouting.
 */
export function Heading({ level, size, id, className, children }: HeadingProps) {
  const Tag = `h${level}` as const;
  const classes = [styles.heading, sizeClass[size ?? defaultSize[level]], className]
    .filter(Boolean)
    .join(' ');

  return (
    <Tag id={id} className={classes}>
      {children}
    </Tag>
  );
}
