import { Icon, Link, Text } from '../../atoms';
import styles from './Breadcrumb.module.css';

export type BreadcrumbItem = {
  label: string;
  /** Omit on the last item: the page you are already on is not a link. */
  to?: string;
};

export type BreadcrumbProps = {
  items: BreadcrumbItem[];
  /** Accessible name for the navigation landmark. */
  label?: string;
  className?: string;
};

/**
 * The trail back up the hierarchy. The current page is the last item and is
 * marked `aria-current="page"` rather than being made into a link to itself.
 */
export function Breadcrumb({ items, label = 'Breadcrumb', className }: BreadcrumbProps) {
  return (
    <nav aria-label={label} className={[styles.breadcrumb, className].filter(Boolean).join(' ')}>
      <ol className={styles.list}>
        {items.map((item, index) => {
          const isLast = index === items.length - 1;
          return (
            <li key={`${item.label}-${index}`} className={styles.item}>
              {index > 0 ? (
                <Icon name="chevron-right" size="sm" className={styles.separator} />
              ) : null}
              {item.to && !isLast ? (
                <Link to={item.to} variant="quiet">
                  {item.label}
                </Link>
              ) : (
                <span className={styles.current} aria-current={isLast ? 'page' : undefined}>
                  <Text as="span" size="sm" weight="medium">
                    {item.label}
                  </Text>
                </span>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
