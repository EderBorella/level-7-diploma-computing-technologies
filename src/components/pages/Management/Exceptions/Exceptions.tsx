import { useState } from 'react';
import { Heading, Text } from '../../../atoms';
import { Alert } from '../../../molecules';
import { formatDueAt } from '../../../../lib/dates';
import { ExceptionList, KpiRow } from '../../../organisms';
import { useStore } from '../../../../store/storeContext';
import { exceptionFigures, reasonLabel } from '../analytics';
import styles from './Exceptions.module.css';

/**
 * Exception handling (UR-17 / SR-16).
 *
 * The queue of everything that has gone wrong, filterable by reason and by
 * whether it is settled. Resolving is three clicks from the management
 * landing screen: Exceptions in the navigation, Resolve on the entry, then
 * Resolve again to confirm. The confirmation is there because closing an
 * exception by a stray tap would quietly lose the record of a failure.
 *
 * Settling one dispatches `resolve-exception`, so the counts above the list
 * and the figures on every other management screen move with it.
 */
export function Exceptions() {
  const { state, dispatch } = useStore();
  const [settled, setSettled] = useState<string | null>(null);

  const figures = exceptionFigures(state);

  const resolve = (exceptionId: string) => {
    const exception = state.exceptions.find(candidate => candidate.id === exceptionId);
    const reference = exception
      ? state.orders.find(order => order.id === exception.orderId)?.reference
      : undefined;

    dispatch({ type: 'resolve-exception', exceptionId });
    setSettled(
      exception
        ? `${reasonLabel(exception.reason)} on ${reference ?? exception.orderId}`
        : exceptionId,
    );
  };

  return (
    <div className={styles.page}>
      <header className={styles.intro}>
        <Heading level={1}>Exception handling</Heading>
        <Text as="p" tone="muted">
          Everything reported against an order this week, and the queue of what is still
          waiting to be settled.
        </Text>
      </header>

      <KpiRow
        label="The state of the exception queue"
        headingLevel={2}
        items={[
          {
            label: 'Still open',
            value: String(figures.open),
            unit: `of ${figures.total} raised this week`,
            icon: 'warning',
          },
          {
            label: 'Already settled',
            value: String(figures.resolved),
            unit: `of ${figures.total} raised this week`,
            icon: 'tick',
          },
          {
            label: 'Raised today',
            value: String(figures.raisedToday),
            unit: 'reported on the day of the run',
            icon: 'clock',
          },
          {
            label: 'Orders affected',
            value: String(figures.ordersAffected),
            unit: 'carrying an open exception',
            icon: 'parcel',
          },
        ]}
      />

      {figures.oldestOpen ? (
        <Text as="p" size="sm" tone="muted">
          {`The oldest open exception is ${reasonLabel(figures.oldestOpen.reason)}, raised on ${formatDueAt(figures.oldestOpen.raisedAt)}.`}
        </Text>
      ) : null}

      {settled ? (
        <Alert
          tone="success"
          title="Exception resolved"
          headingLevel={2}
          onDismiss={() => setSettled(null)}
        >
          <Text as="p">{`${settled} is now marked as settled. The record of it stays on the order.`}</Text>
        </Alert>
      ) : null}

      <section className={styles.listCard}>
        <ExceptionList
          exceptions={state.exceptions}
          orders={state.orders}
          onResolve={resolve}
          headingLevel={2}
        />
      </section>
    </div>
  );
}
