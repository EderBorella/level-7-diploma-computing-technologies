import { Badge, Icon, Link, Text } from '../../atoms';
import { useFidelity } from '../../../fidelity/fidelityContext';
import type { Address, RouteStop } from '../../../types/domain';
import styles from './StopCard.module.css';

export type StopCardProps = {
  stop: RouteStop;
  /** Where the driver is going. */
  address: Address;
  /** The order reference for this stop. */
  reference: string;
  /** Where the card opens. Defaults to the stop's own screen. */
  href?: string;
  /** Number of parcels to hand over. */
  parcelCount?: number;
  /** Render as a list item when the cards sit inside a `ul` or `ol`. */
  as?: 'div' | 'li';
  className?: string;
};

/**
 * One stop on a driver's round. The whole card is the tap target and it is
 * deliberately large: it is pressed at the kerbside, one-handed, often in
 * the rain.
 */
export function StopCard({
  stop,
  address,
  reference,
  href,
  parcelCount,
  as = 'div',
  className,
}: StopCardProps) {
  const { copy } = useFidelity();
  const Root = as;
  const to = href ?? `/driver/stops/${stop.orderId}`;

  const classes = [styles.stop, stop.completed ? styles.done : undefined, className]
    .filter(Boolean)
    .join(' ');

  return (
    <Root className={classes}>
      <Link to={to} className={styles.target}>
        <span className={styles.sequence} aria-hidden="true">
          {stop.sequence}
        </span>

        <span className={styles.body}>
          <span className={styles.headline}>
            <Text as="span" weight="bold" className={styles.address}>
              {`Stop ${stop.sequence}: ${copy(address.line1)}`}
            </Text>
            <Text as="span" size="sm" tone="muted" mono>
              {`${address.town} ${address.postcode}`}
            </Text>
          </span>

          <span className={styles.facts}>
            <Text as="span" size="sm" className={styles.fact}>
              <Icon name="clock" size="sm" />
              {stop.completed ? `Delivered, due ${stop.eta}` : `Due ${stop.eta}`}
            </Text>
            <Text as="span" size="sm" tone="muted" mono>
              {reference}
            </Text>
            {typeof parcelCount === 'number' ? (
              <Text as="span" size="sm" tone="muted">
                {parcelCount === 1 ? '1 parcel' : `${parcelCount} parcels`}
              </Text>
            ) : null}
          </span>
        </span>

        <span className={styles.state}>
          {stop.completed ? (
            <Badge tone="success" icon="tick">
              Done
            </Badge>
          ) : (
            <Badge tone="neutral" icon="parcel">
              Open
            </Badge>
          )}
        </span>
      </Link>
    </Root>
  );
}
