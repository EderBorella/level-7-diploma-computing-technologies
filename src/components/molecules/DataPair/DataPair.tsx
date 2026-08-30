import type { ReactNode } from 'react';
import { Text } from '../../atoms';
import styles from './DataPair.module.css';

export type DataPairProps = {
  /** The name of the fact, e.g. "Delivery postcode". */
  term: string;
  /** Set the value in the monospace family, references, postcodes, registrations. */
  mono?: boolean;
  /** Put the term and the value side by side instead of stacked. */
  inline?: boolean;
  className?: string;
  /** The value itself. */
  children: ReactNode;
};

/**
 * One labelled fact on a detail screen. It renders a `dt`/`dd` pair, so it
 * must sit inside a `dl`: that is what makes the relationship between the
 * name and the value real rather than merely visual.
 */
export function DataPair({ term, mono = false, inline = false, className, children }: DataPairProps) {
  const classes = [styles.pair, inline ? styles.inline : undefined, className]
    .filter(Boolean)
    .join(' ');

  return (
    <div className={classes}>
      <Text as="dt" size="sm" tone="muted" className={styles.term}>
        {term}
      </Text>
      <Text as="dd" weight="medium" mono={mono} className={styles.value}>
        {children}
      </Text>
    </div>
  );
}
