import type { ReactNode } from 'react';
import { Link as RouterLink, type LinkProps as RouterLinkProps } from 'react-router-dom';
import { Icon } from '../Icon/Icon';
import type { IconName } from '../Icon/icons';
import styles from './Link.module.css';

export type LinkVariant = 'default' | 'quiet';

export type LinkProps = {
  variant?: LinkVariant;
  /** Optional decorative glyph shown before the label. */
  icon?: IconName;
  /** Optional decorative glyph shown after the label, e.g. a chevron. */
  trailingIcon?: IconName;
  /** Give a link its own touch-sized row when it stands alone. */
  standalone?: boolean;
  children: ReactNode;
} & Omit<RouterLinkProps, 'children'>;

/**
 * In-app navigation. Wraps React Router's `Link` so client-side routing keeps
 * working, while the styling and the underline stay consistent.
 */
export function Link({
  variant = 'default',
  icon,
  trailingIcon,
  standalone = false,
  children,
  className,
  ...rest
}: LinkProps) {
  const classes = [
    styles.link,
    variant === 'quiet' ? styles.quiet : undefined,
    standalone ? styles.standalone : undefined,
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <RouterLink className={classes} {...rest}>
      {icon ? <Icon name={icon} size="sm" /> : null}
      <span>{children}</span>
      {trailingIcon ? <Icon name={trailingIcon} size="sm" /> : null}
    </RouterLink>
  );
}
