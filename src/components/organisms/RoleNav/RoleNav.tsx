import { NavItem } from '../../molecules';
import type { IconName } from '../../atoms';
import styles from './RoleNav.module.css';

export type RoleNavEntry = {
  /** Where the entry goes. */
  to: string;
  /** The visible wording. Never an icon on its own. */
  label: string;
  /** Decorative glyph shown before the label. */
  icon: IconName;
  /** A count shown after the label, e.g. outstanding exceptions. */
  count?: number;
};

export type RoleNavProps = {
  entries: RoleNavEntry[];
  /** The path currently open, so one entry can be marked as the current page. */
  currentPath?: string;
  /** Accessible name for the navigation landmark. */
  label?: string;
  /** Lay the entries out in a row instead of a column. */
  orientation?: 'vertical' | 'horizontal';
  className?: string;
};

/**
 * The navigation for whichever role is signed in. Every entry carries a word
 * as well as a glyph, and the entry for the page you are on is announced as
 * the current page rather than only being tinted.
 */
export function RoleNav({
  entries,
  currentPath,
  label = 'Primary',
  orientation = 'vertical',
  className,
}: RoleNavProps) {
  const classes = [
    styles.nav,
    orientation === 'horizontal' ? styles.horizontal : styles.vertical,
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <nav aria-label={label} className={classes}>
      <ul className={styles.list}>
        {entries.map(entry => (
          <li key={entry.to} className={styles.item}>
            <NavItem
              to={entry.to}
              icon={entry.icon}
              label={entry.label}
              count={entry.count}
              active={entry.to === currentPath}
            />
          </li>
        ))}
      </ul>
    </nav>
  );
}
