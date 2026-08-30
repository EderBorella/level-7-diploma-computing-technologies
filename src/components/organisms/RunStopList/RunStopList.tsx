import { Heading, Text } from '../../atoms';
import { EmptyState, StopCard } from '../../molecules';
import type { DeliveryRoute, Order } from '../../../types/domain';
import styles from './RunStopList.module.css';

export type RunStopListProps = {
  route: DeliveryRoute;
  /** Every order the run's stops point at. */
  orders: Order[];
  /** Where each stop opens. Defaults to the driver's own stop screen. */
  hrefFor?: (orderId: string) => string;
  /** Show the run reference and the drops remaining above the list. */
  showSummary?: boolean;
  headingLevel?: 2 | 3;
  className?: string;
};

/**
 * The driver's run sheet, in the order it is to be driven.
 *
 * It is an ordered list, so the sequence is in the markup rather than only in
 * the numbers drawn on the cards. Each stop is a `StopCard`, which is a
 * single large tap target: these are pressed at the kerbside, one-handed,
 * often in the rain.
 */
export function RunStopList({
  route,
  orders,
  hrefFor,
  showSummary = true,
  headingLevel = 2,
  className,
}: RunStopListProps) {
  const orderOf = (orderId: string) => orders.find(order => order.id === orderId);
  const remaining = route.stops.filter(stop => !stop.completed).length;
  const done = route.stops.length - remaining;

  return (
    <section className={[styles.run, className].filter(Boolean).join(' ')}>
      {showSummary ? (
        <div className={styles.summary}>
          <Heading level={headingLevel} size="xl">
            {`Run ${route.reference}`}
          </Heading>
          <Text as="p" size="lg" weight="medium">
            {remaining === 1 ? '1 drop remaining' : `${remaining} drops remaining`}
          </Text>
          <Text as="p" size="sm" tone="muted">
            {`${done} of ${route.stops.length} stops done. ${
              route.startedAt ? 'This run has started.' : 'This run has not started yet.'
            }`}
          </Text>
        </div>
      ) : null}

      {route.stops.length === 0 ? (
        <EmptyState
          icon="route"
          title="No stops on this run"
          description="Nothing has been planned onto this run yet. The office will add stops before it goes out."
        />
      ) : (
        <ol className={styles.stops}>
          {route.stops.map(stop => {
            const order = orderOf(stop.orderId);
            if (!order) return null;
            return (
              <StopCard
                key={stop.orderId}
                as="li"
                stop={stop}
                address={order.delivery}
                reference={order.reference}
                parcelCount={order.parcels.length}
                href={hrefFor ? hrefFor(stop.orderId) : undefined}
                className={styles.stop}
              />
            );
          })}
        </ol>
      )}
    </section>
  );
}
