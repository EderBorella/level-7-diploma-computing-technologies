import type { ReactNode } from 'react';
import { Heading, Icon, Text } from '../../atoms';
import type { IconName } from '../../atoms';
import { useFidelity } from '../../../fidelity/fidelityContext';
import styles from './EmptyState.module.css';

export type EmptyStateProps = {
  /** Decorative glyph. The heading carries the meaning. */
  icon?: IconName;
  /** Says what is not here, in plain words. */
  title: string;
  /** Why it is empty, and what to do about it. */
  description?: string;
  /** Heading level, so the state fits the page outline. */
  headingLevel?: 2 | 3 | 4;
  /** The way out, usually a Button or a Link. */
  action?: ReactNode;
  className?: string;
};

/**
 * What a list shows when it has nothing in it. An empty list without an
 * explanation reads as a fault, so this always says what is missing and
 * offers the next step.
 */
export function EmptyState({
  icon = 'parcel',
  title,
  description,
  headingLevel = 3,
  action,
  className,
}: EmptyStateProps) {
  const { copy } = useFidelity();

  return (
    <div className={[styles.empty, className].filter(Boolean).join(' ')}>
      <Icon name={icon} size="lg" className={styles.icon} />
      <Heading level={headingLevel} size="lg">
        {title}
      </Heading>
      {description ? (
        <Text tone="muted" className={styles.description}>
          {copy(description)}
        </Text>
      ) : null}
      {action ? <div className={styles.action}>{action}</div> : null}
    </div>
  );
}
