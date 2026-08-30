import { useState } from 'react';
import { Annotation, Heading, Link, StatusPill, Text, VisuallyHidden } from '../../../atoms';
import { EmptyState, StatCard } from '../../../molecules';
import { DataTable } from '../../../organisms';
import type { DataTableColumn } from '../../../organisms';
import type { Order } from '../../../../types/domain';
import { formatUkDate, outcomeWords, useCustomerScope } from '../customerData';
import styles from './History.module.css';

/** "Everything" is not an outcome, so the filter carries it separately. */
type OutcomeFilter = 'all' | 'delivered' | 'failed' | 'open';

const OUTCOME_TABS: { value: OutcomeFilter; label: string }[] = [
  { value: 'all', label: 'Every booking' },
  { value: 'delivered', label: 'Delivered' },
  { value: 'failed', label: 'Not delivered' },
  { value: 'open', label: 'Still on its way' },
];

function matches(order: Order, filter: OutcomeFilter): boolean {
  if (filter === 'all') return true;
  if (filter === 'delivered') return order.status === 'delivered';
  if (filter === 'failed') return order.status === 'failed';
  return order.status !== 'delivered' && order.status !== 'failed';
}

/**
 * Everything booked on this account, and how each one ended (UR-13 / SR-12).
 *
 * The rows come from `useCustomerScope`, which is the only place these screens
 * read orders from, so the table can only ever hold this account's work. The
 * count beneath the caption says so out loud, a customer should be able to
 * see that they are being shown a slice, not the whole board.
 */
export function History() {
  const { customer, orders, totalOrderCount } = useCustomerScope();
  const [filter, setFilter] = useState<OutcomeFilter>('all');

  const rows = orders.filter(order => matches(order, filter));

  const delivered = orders.filter(order => order.status === 'delivered').length;
  const failed = orders.filter(order => order.status === 'failed').length;
  const open = orders.length - delivered - failed;

  const columns: DataTableColumn<Order>[] = [
    {
      key: 'reference',
      header: 'Reference',
      rowHeader: true,
      sortValue: order => order.reference,
      render: order => (
        <Link
          to={`/customer?order=${order.id}`}
          trailingIcon="chevron-right"
          className={styles.nowrap}
        >
          {order.reference}
        </Link>
      ),
    },
    {
      key: 'booked',
      header: 'Booked',
      sortValue: order => order.bookedAt,
      render: order => (
        <Text as="span" size="sm" className={styles.nowrap}>
          {formatUkDate(order.bookedAt)}
        </Text>
      ),
    },
    {
      key: 'delivery',
      header: 'Delivered to',
      sortValue: order => `${order.delivery.town} ${order.delivery.postcode}`,
      render: order => (
        <Text as="span" size="sm">
          {`${order.delivery.town} ${order.delivery.postcode}`}
        </Text>
      ),
    },
    {
      key: 'parcels',
      header: 'Parcels',
      align: 'end',
      sortValue: order => order.parcels.length,
      render: order => (
        <Text as="span" size="sm">
          {String(order.parcels.length)}
        </Text>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      sortValue: order => order.status,
      render: order => <StatusPill status={order.status} />,
    },
    {
      key: 'outcome',
      header: 'Outcome',
      sortValue: order => outcomeWords(order),
      render: order => (
        <Text as="span" size="sm" className={styles.nowrap}>
          {outcomeWords(order)}
        </Text>
      ),
    },
    {
      key: 'proof',
      header: 'Proof of delivery',
      sortValue: order => (order.pod ? 'Recorded' : 'None'),
      render: order =>
        order.pod ? (
          <Text as="span" size="sm">
            {`Signed for at ${formatUkDate(order.pod.capturedAt)}`}
          </Text>
        ) : (
          <Text as="span" size="sm" tone="muted">
            Not yet recorded
          </Text>
        ),
    },
    {
      key: 'action',
      header: 'Action',
      align: 'end',
      render: order => (
        <Link
          to={`/customer/issue/${order.id}`}
          icon="warning"
          standalone
          className={styles.nowrap}
        >
          Report a problem
          <VisuallyHidden>{` with ${order.reference}`}</VisuallyHidden>
        </Link>
      ),
    },
  ];

  return (
    <div className={styles.page}>
      <div className={styles.intro}>
        <div className={styles.heading}>
          <Heading level={1}>Previous deliveries</Heading>
          <Text as="p" tone="muted">
            {customer
              ? `Every booking made on the ${customer.name} account, newest first, with how it ended.`
              : 'Every booking made on your account, newest first, with how it ended.'}
          </Text>
        </div>
        <Link to="/customer/book" icon="plus" standalone>
          Book a delivery
        </Link>
      </div>

      <div className={styles.stats}>
        <StatCard
          headingLevel={2}
          label="Bookings on your account"
          value={String(orders.length)}
          unit={orders.length === 1 ? 'booking' : 'bookings'}
          icon="parcel"
        />
        <StatCard
          headingLevel={2}
          label="Delivered"
          value={String(delivered)}
          unit="completed"
          icon="tick"
        />
        <StatCard
          headingLevel={2}
          label="Still on its way"
          value={String(open)}
          unit="in progress"
          icon="van"
        />
        <StatCard
          headingLevel={2}
          label="Not delivered"
          value={String(failed)}
          unit="to sort out"
          icon="warning"
        />
      </div>

      <div className={styles.panel}>
        <div className={styles.filters} role="group" aria-label="Filter by outcome">
          {OUTCOME_TABS.map(tab => (
            <button
              key={tab.value}
              type="button"
              className={[styles.filter, filter === tab.value ? styles.filterOn : undefined]
                .filter(Boolean)
                .join(' ')}
              aria-pressed={filter === tab.value}
              onClick={() => setFilter(tab.value)}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <Text as="p" size="sm" tone="muted">
          {`Showing ${rows.length} of ${orders.length} bookings on your account. ` +
            `${totalOrderCount} deliveries are on the board in total; the rest belong to other customers and are not yours to see.`}
        </Text>

        {orders.length === 0 ? (
          <EmptyState
            icon="parcel"
            headingLevel={2}
            title="No bookings yet"
            description="Nothing has been booked on this account. Book a delivery and it will be listed here."
            action={
              <Link to="/customer/book" icon="plus" standalone>
                Book a delivery
              </Link>
            }
          />
        ) : (
          <DataTable
            caption="Your bookings"
            columns={columns}
            rows={rows}
            getRowKey={order => order.id}
            defaultSort={{ key: 'booked', direction: 'descending' }}
            emptyTitle="Nothing with that outcome"
            emptyDescription="No booking on your account ended that way. Choose Every booking to see them all."
          />
        )}

        <Annotation block>
          Scoped to the signed-in customer&rsquo;s linked account id. The table never reads the
          whole order list. The count above is deliberately shown so the scoping is visible
          rather than merely claimed.
        </Annotation>
      </div>
    </div>
  );
}
