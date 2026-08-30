import { Heading, Icon, Text } from '../../atoms';
import type { IconName } from '../../atoms';
import styles from './StatCard.module.css';

export type StatChangeDirection = 'up' | 'down' | 'steady';

export type StatCardProps = {
  /** What is being counted, e.g. "Deliveries completed". */
  label: string;
  /** The figure itself, already formatted. */
  value: string;
  /** Units or qualifier shown beside the figure, e.g. "of 412". */
  unit?: string;
  /** Decorative glyph. The label carries the meaning. */
  icon?: IconName;
  /**
   * Movement since the comparison period. The direction is spelled out in
   * words as well as arrows, so it reads in greyscale.
   */
  change?: { direction: StatChangeDirection; label: string };
  /** Heading level for the label, so the card fits the page outline. */
  headingLevel?: 2 | 3 | 4;
  className?: string;
};

const directionWord: Record<StatChangeDirection, string> = {
  up: 'Up',
  down: 'Down',
  steady: 'Steady',
};

const directionIcon: Record<StatChangeDirection, IconName> = {
  up: 'chart',
  down: 'chart',
  steady: 'clock',
};

/** One key figure, its label, and how it has moved. */
export function StatCard({
  label,
  value,
  unit,
  icon,
  change,
  headingLevel = 3,
  className,
}: StatCardProps) {
  return (
    <div className={[styles.card, className].filter(Boolean).join(' ')}>
      <div className={styles.header}>
        {icon ? <Icon name={icon} size="md" /> : null}
        <Heading level={headingLevel} size="lg">
          {label}
        </Heading>
      </div>
      <Text as="p" className={styles.figure}>
        <span className={styles.value}>{value}</span>
        {unit ? <span className={styles.unit}>{unit}</span> : null}
      </Text>
      {change ? (
        <Text as="span" size="sm" tone="muted" className={styles.change}>
          <Icon name={directionIcon[change.direction]} size="sm" />
          {`${directionWord[change.direction]}, ${change.label}`}
        </Text>
      ) : null}
    </div>
  );
}
