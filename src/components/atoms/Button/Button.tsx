import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { Icon } from '../Icon/Icon';
import type { IconName } from '../Icon/icons';
import styles from './Button.module.css';

export type ButtonVariant = 'primary' | 'secondary' | 'quiet' | 'danger';
export type ButtonSize = 'md' | 'touch';

export type ButtonProps = {
  /** Visual weight of the action. */
  variant?: ButtonVariant;
  /** `touch` meets the 48px driver minimum in both directions. */
  size?: ButtonSize;
  /** Optional decorative glyph shown before the label. */
  icon?: IconName;
  /** Stretch the button to fill its container. */
  fullWidth?: boolean;
  /** The visible label. Never omit it: an icon alone is not a label. */
  children: ReactNode;
} & Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children'>;

/**
 * The standard action control. Always renders a visible text label so the
 * button reads correctly to screen readers and in wireframe mode.
 */
export function Button({
  variant = 'primary',
  size = 'md',
  icon,
  fullWidth = false,
  children,
  className,
  type = 'button',
  ...rest
}: ButtonProps) {
  const classes = [
    styles.button,
    styles[variant],
    styles[size],
    fullWidth ? styles.full : undefined,
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <button type={type} className={classes} {...rest}>
      {icon ? <Icon name={icon} size={size === 'touch' ? 'md' : 'sm'} /> : null}
      <span>{children}</span>
    </button>
  );
}
