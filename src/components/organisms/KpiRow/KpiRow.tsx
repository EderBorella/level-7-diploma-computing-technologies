import { StatCard, type StatCardProps } from '../../molecules';
import styles from './KpiRow.module.css';

export type KpiRowProps = {
  /** Names the set of figures, e.g. "Service performance today". */
  label: string;
  /** One entry per figure. Four is about as many as a row can carry. */
  items: StatCardProps[];
  /** Heading level for each figure's label, so the row fits the page outline. */
  headingLevel?: 2 | 3 | 4;
  className?: string;
};

/**
 * The band of headline figures at the top of a dashboard. It is a list, so a
 * screen reader announces how many figures there are before reading them, and
 * it wraps rather than shrinking the cards when the window or the font gets
 * bigger.
 */
export function KpiRow({ label, items, headingLevel = 3, className }: KpiRowProps) {
  return (
    <section aria-label={label} className={[styles.row, className].filter(Boolean).join(' ')}>
      <ul className={styles.list}>
        {items.map(item => (
          <li key={item.label} className={styles.item}>
            <StatCard {...item} headingLevel={headingLevel} className={styles.card} />
          </li>
        ))}
      </ul>
    </section>
  );
}
