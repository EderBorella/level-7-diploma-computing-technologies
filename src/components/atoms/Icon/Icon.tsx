import { useFidelity } from '../../../fidelity/fidelityContext';
import { icons, type IconName } from './icons';
import styles from './Icon.module.css';

export type IconSize = 'sm' | 'md' | 'lg';

export type IconProps = {
  /** Which glyph to draw. */
  name: IconName;
  /** Footprint of the icon. Identical in both fidelities. */
  size?: IconSize;
  className?: string;
};

/**
 * A decorative glyph. Icons are always `aria-hidden`, so anything that carries
 * meaning must sit beside a visible text label.
 */
export function Icon({ name, size = 'md', className }: IconProps) {
  const { isWireframe } = useFidelity();
  const classes = [styles.icon, styles[size], className].filter(Boolean).join(' ');

  if (isWireframe) {
    return <span className={`${classes} ${styles.placeholder}`} aria-hidden="true" />;
  }

  return (
    <svg
      className={classes}
      viewBox="0 0 24 24"
      aria-hidden="true"
      focusable="false"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {icons[name]}
    </svg>
  );
}
