import { useState } from 'react';
import { Heading, Link, Select, StatusPill, Text, VisuallyHidden } from '../../../atoms';
import { MapPanel, SearchField, StatCard } from '../../../molecules';
import { DataTable } from '../../../organisms';
import type { DataTableColumn } from '../../../organisms';
import { useStore } from '../../../../store/storeContext';
import type { Order, OrderStatus } from '../../../../types/domain';
import { formatDue } from '../../../../lib/dates';
import { counterpartyName } from '../parties';
import styles from './ActiveDeliveries.module.css';

/** "All" is not a status, so the filter carries it separately. */
type StatusFilter = OrderStatus | 'all';

const STATUS_OPTIONS: { value: StatusFilter; label: string }[] = [
  { value: 'all', label: 'Every status' },
  { value: 'booked', label: 'Booked' },
  { value: 'collected', label: 'Collected' },
  { value: 'in-transit', label: 'In transit' },
  { value: 'delivered', label: 'Delivered' },
  { value: 'failed', label: 'Failed' },
];

/**
 * The administrator's landing screen (UR-10 / SR-10).
 *
 * Everything on the board in one real table, filtered by status and by a free
 * text search over the reference, the customer and the delivery town. The
 * reference is the link into the booking, and each row carries the one action
 * a planner reaches for from here, putting a driver on the job.
 */
export function ActiveDeliveries() {
  const { state } = useStore();
  const [status, setStatus] = useState<StatusFilter>('all');
  const [query, setQuery] = useState('');

  const partyName = (order: Order) =>
    counterpartyName(order, state.customers, state.suppliers);

  const driverName = (id?: string) =>
    id ? (state.drivers.find(driver => driver.id === id)?.name ?? 'Unknown driver') : undefined;

  const needle = query.trim().toLowerCase();
  const rows = state.orders.filter(order => {
    if (status !== 'all' && order.status !== status) return false;
    if (!needle) return true;
    return [
      order.reference,
      order.delivery.town,
      order.delivery.postcode,
      partyName(order),
    ]
      .join(' ')
      .toLowerCase()
      .includes(needle);
  });

  const awaitingDriver = state.orders.filter(order => !order.driverId).length;
  const inTransit = state.orders.filter(order => order.status === 'in-transit').length;
  const delivered = state.orders.filter(order => order.status === 'delivered').length;

  const columns: DataTableColumn<Order>[] = [
    {
      key: 'reference',
      header: 'Reference',
      rowHeader: true,
      sortValue: order => order.reference,
      render: order => (
        <Link
          to={`/admin/order/${order.id}`}
          trailingIcon="chevron-right"
          className={styles.reference}
        >
          {order.reference}
        </Link>
      ),
    },
    {
      key: 'customer',
      header: 'Customer',
      sortValue: order => partyName(order),
      render: order => partyName(order),
    },
    {
      key: 'delivery',
      header: 'Delivering to',
      sortValue: order => `${order.delivery.town} ${order.delivery.postcode}`,
      render: order => (
        <Text as="span" size="sm">
          {`${order.delivery.town} ${order.delivery.postcode}`}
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
      key: 'due',
      header: 'Due',
      sortValue: order => order.dueAt,
      render: order => (
        <Text as="span" size="sm" className={styles.due}>
          {formatDue(order.dueAt)}
        </Text>
      ),
    },
    {
      key: 'driver',
      header: 'Driver',
      sortValue: order => driverName(order.driverId) ?? 'Not yet assigned',
      render: order =>
        driverName(order.driverId) ?? (
          <Text as="span" size="sm" tone="muted" className={styles.unassigned}>
            Not yet assigned
          </Text>
        ),
    },
    {
      key: 'action',
      header: 'Action',
      align: 'end',
      render: order => (
        <Link
          to={`/admin/assign/${order.id}`}
          icon="van"
          standalone
          className={styles.rowAction}
        >
          {order.driverId ? 'Change driver' : 'Assign driver'}
          <VisuallyHidden>{` for ${order.reference}`}</VisuallyHidden>
        </Link>
      ),
    },
  ];

  return (
    <div className={styles.page}>
      <div className={styles.intro}>
        <div className={styles.heading}>
          <Heading level={1}>Active deliveries</Heading>
          <Text as="p" tone="muted">
            Every delivery on the board today, with its status, its driver and when it is due.
          </Text>
        </div>
        <Link to="/admin/new" icon="plus" standalone>
          Take a booking
        </Link>
      </div>

      <div className={styles.stats}>
        <StatCard headingLevel={2} label="On the board" value={String(state.orders.length)} unit="deliveries" icon="parcel" />
        <StatCard headingLevel={2} label="Awaiting a driver" value={String(awaitingDriver)} unit="deliveries" icon="users" />
        <StatCard headingLevel={2} label="In transit" value={String(inTransit)} unit="deliveries" icon="van" />
        <StatCard headingLevel={2} label="Delivered" value={String(delivered)} unit="deliveries" icon="tick" />
      </div>

      <section className={styles.aside} aria-labelledby="delivery-zone">
        <Heading level={2} size="lg" id="delivery-zone">
          Today&rsquo;s delivery zone
        </Heading>
        <div className={styles.mapWrap}>
          <MapPanel
            image="delivery-zone"
            alt="The delivery zone covered by today's runs, west of London."
            caption="Delivery zone, Friday 28 August 2026"
            zone={{
              // An area, not an address: a circle rather than a pin, because a
              // pin would claim a precision the zone has not got. Positioned
              // as a percentage of a static picture, so it is illustrative.
              x: 50,
              y: 52,
              size: 30,
              label: 'Shaded area: the delivery zone covered by today\'s runs, west of London.',
            }}
          />
        </div>
        <Text as="p" size="sm" tone="muted">
          Every run today falls inside this zone. Open a booking to see the stop itself.
        </Text>
      </section>

      {/*
        * The search sits with the table it searches. Above and to one side it
        * read as a page-level control, and a planner narrowing sixty rows had
        * to look somewhere other than the thing that was changing.
        */}
      <DataTable
        caption="Deliveries on the board"
        toolbar={
          <div className={styles.filters}>
            <SearchField
              id="deliveries-search"
              label="Search deliveries"
              hint="Search by reference, by customer or by delivery town."
              className={styles.search}
              value={query}
              onValueChange={setQuery}
              onSearch={setQuery}
              buttonLabel="Search"
            />
            <Select
              id="deliveries-status"
              label="Filter by status"
              className={styles.statusFilter}
              value={status}
              options={STATUS_OPTIONS}
              onChange={event => setStatus(event.target.value as StatusFilter)}
            />
          </div>
        }
        columns={columns}
        rows={rows}
        getRowKey={order => order.id}
        defaultSort={{ key: 'due', direction: 'ascending' }}
        emptyTitle="No deliveries match those filters"
        emptyDescription="Clear the search box or choose every status, and the board will come back."
      />
    </div>
  );
}
