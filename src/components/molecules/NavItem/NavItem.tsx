import { Badge, Link } from '../../atoms';
import type { IconName } from '../../atoms';
import styles from './NavItem.module.css';

export type NavItemProps = {
  /** Where the item goes. */
  to: string;
  /** Decorative glyph shown before the label. */
  icon: IconName;
  /** The visible wording. Never an icon on its own. */
  label: string;
  /** Marks this as the page currently being shown. */
  active?: boolean;
  /** A count shown after the label, e.g. outstanding exceptions. */
  count?: number;
  className?: string;
};

/**
 * One entry in the main navigation. The active entry is marked with
 * `aria-current="page"` and carries a heavy edge, so the current position is
 * clear without depending on the fill colour alone.
 */
export function NavItem({ to, icon, label, active = false, count, className }: NavItemProps) {
  const classes = [styles.navItem, active ? styles.active : undefined, className]
    .filter(Boolean)
    .join(' ');

  return (
    <Link
      to={to}
      variant="quiet"
      icon={icon}
      className={classes}
      aria-current={active ? 'page' : undefined}
    >
      <span className={styles.label}>{label}</span>
      {typeof count === 'number' ? (
        <Badge tone={count > 0 ? 'warning' : 'neutral'} className={styles.count}>
          {`${count} open`}
        </Badge>
      ) : null}
    </Link>
  );
}
