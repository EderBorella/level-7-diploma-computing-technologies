import { useState } from 'react';
import { Badge, Heading, Link, Select, Text } from '../../../atoms';
import { StatCard } from '../../../molecules';
import { DataTable } from '../../../organisms';
import type { DataTableColumn } from '../../../organisms';
import { useStore } from '../../../../store/storeContext';
import { formatDueAt } from '../../../../lib/dates';
import { reasonLabel } from '../../Management/analytics';
import type { DeliveryException } from '../../../../types/domain';
import styles from './Problems.module.css';

type SettledFilter = 'open' | 'settled' | 'all';

const FILTERS: { value: SettledFilter; label: string }[] = [
  { value: 'open', label: 'Still open' },
  { value: 'settled', label: 'Already settled' },
  { value: 'all', label: 'Everything reported' },
];

/**
 * Everything reported against a delivery, in front of the administrator
 * (UR-17 / SR-16).
 *
 * The requirement is that a driver's exception is immediately visible to
 * administrators. It was reaching the store and appearing on the management
 * queue, which is a different role with different screens, so the office could
 * see a delivery had failed without ever seeing why.
 *
 * Read-only on purpose. Settling an exception belongs to management, whose
 * screen already does it and counts it; duplicating that here would let two
 * roles close the same record and make the figures on both screens arguable.
 * What the administrator needs is to know, and to be one click from the
 * booking it happened to.
 */
export function Problems() {
  const { state } = useStore();
  const [settled, setSettled] = useState<SettledFilter>('open');

  const referenceOf = (orderId: string) =>
    state.orders.find(order => order.id === orderId)?.reference ?? orderId;

  const rows = state.exceptions.filter(exception => {
    if (settled === 'open') return !exception.resolved;
    if (settled === 'settled') return exception.resolved;
    return true;
  });

  const open = state.exceptions.filter(exception => !exception.resolved).length;
  const affected = new Set(
    state.exceptions.filter(exception => !exception.resolved).map(exception => exception.orderId),
  ).size;

  const columns: DataTableColumn<DeliveryException>[] = [
    {
      key: 'reference',
      header: 'Delivery',
      rowHeader: true,
      sortValue: exception => referenceOf(exception.orderId),
      render: exception => (
        <Link
          to={`/admin/order/${exception.orderId}`}
          trailingIcon="chevron-right"
          className={styles.reference}
        >
          {referenceOf(exception.orderId)}
        </Link>
      ),
    },
    {
      key: 'reason',
      header: 'What went wrong',
      sortValue: exception => reasonLabel(exception.reason),
      render: exception => reasonLabel(exception.reason),
    },
    {
      key: 'note',
      header: 'What was said',
      sortValue: exception => exception.note ?? '',
      render: exception => (
        <Text as="span" size="sm" tone="muted">
          {exception.note ?? 'No note left'}
        </Text>
      ),
    },
    {
      key: 'raisedBy',
      header: 'Reported by',
      sortValue: exception => exception.raisedBy,
      render: exception => (
        <Text as="span" size="sm">
          {exception.raisedBy}
        </Text>
      ),
    },
    {
      key: 'raisedAt',
      header: 'When',
      sortValue: exception => exception.raisedAt,
      render: exception => (
        <Text as="span" size="sm" className={styles.when}>
          {formatDueAt(exception.raisedAt)}
        </Text>
      ),
    },
    {
      key: 'state',
      header: 'State',
      sortValue: exception => (exception.resolved ? 'settled' : 'open'),
      render: exception => (
        <Badge
          tone={exception.resolved ? 'success' : 'warning'}
          icon={exception.resolved ? 'tick' : 'warning'}
        >
          {exception.resolved ? 'Settled' : 'Open'}
        </Badge>
      ),
    },
  ];

  return (
    <div className={styles.page}>
      <div className={styles.heading}>
        <Heading level={1}>Problems reported</Heading>
        <Text as="p" tone="muted">
          Everything a driver, a customer or a supplier has reported against a delivery. Open the
          reference to see the booking it happened to. Settling a problem is management&rsquo;s to
          do, so nothing here changes a record.
        </Text>
      </div>

      <div className={styles.stats}>
        <StatCard
          headingLevel={2}
          label="Still open"
          value={String(open)}
          unit={`of ${state.exceptions.length} reported this week`}
          icon="warning"
        />
        <StatCard
          headingLevel={2}
          label="Deliveries affected"
          value={String(affected)}
          unit="with an open problem against them"
          icon="parcel"
        />
      </div>

      <DataTable
        caption="Problems reported against a delivery"
        toolbar={
          <Select
            id="problems-filter"
            label="Show"
            hint="Open problems are the ones still waiting on somebody."
            value={settled}
            options={FILTERS}
            onChange={event => setSettled(event.target.value as SettledFilter)}
          />
        }
        columns={columns}
        rows={rows}
        getRowKey={exception => exception.id}
        defaultSort={{ key: 'raisedAt', direction: 'descending' }}
        emptyTitle="Nothing reported"
        emptyDescription="No problem matches that filter. Choose everything reported to see the settled ones too."
      />
    </div>
  );
}
