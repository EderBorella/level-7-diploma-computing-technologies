import type { ReactNode } from 'react';
import { Icon } from '../Icon/Icon';
import type { IconName } from '../Icon/icons';
import styles from './Badge.module.css';

export type BadgeTone = 'neutral' | 'info' | 'success' | 'warning' | 'danger';

export type BadgeProps = {
  tone?: BadgeTone;
  /** Optional decorative glyph. The text label carries the meaning. */
  icon?: IconName;
  className?: string;
  children: ReactNode;
};

/**
 * A small count or label chip. The tone tints it, but the wording always
 * carries the meaning, so it still reads in greyscale.
 */
export function Badge({ tone = 'neutral', icon, className, children }: BadgeProps) {
  const classes = [styles.badge, styles[tone], className].filter(Boolean).join(' ');

  return (
    <span className={classes}>
      {icon ? <Icon name={icon} size="sm" /> : null}
      <span>{children}</span>
    </span>
  );
}
