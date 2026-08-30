import type { ReactNode } from 'react';
import styles from './Text.module.css';

export type TextElement = 'p' | 'span' | 'div' | 'strong' | 'small' | 'dd' | 'dt' | 'li';
export type TextSize = 'xs' | 'sm' | 'base' | 'lg';
export type TextWeight = 'regular' | 'medium' | 'bold';
export type TextTone = 'default' | 'muted';

export type TextProps = {
  /** Which element to render. Choose for meaning, not for looks. */
  as?: TextElement;
  size?: TextSize;
  weight?: TextWeight;
  tone?: TextTone;
  /** Use the monospace family for references, postcodes and registrations. */
  mono?: boolean;
  id?: string;
  className?: string;
  children: ReactNode;
};

/** Body copy at a handful of sanctioned sizes, weights and tones. */
export function Text({
  as = 'p',
  size = 'base',
  weight = 'regular',
  tone = 'default',
  mono = false,
  id,
  className,
  children,
}: TextProps) {
  const Tag = as;
  const classes = [
    styles.text,
    styles[size],
    styles[weight],
    styles[tone],
    mono ? styles.mono : undefined,
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <Tag id={id} className={classes}>
      {children}
    </Tag>
  );
}
