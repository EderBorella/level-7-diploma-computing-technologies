import { useState } from 'react';
import { Heading, Link, Select, StatusPill, Text, VisuallyHidden } from '../../../atoms';
import { Alert, SearchField, StatCard } from '../../../molecules';
import { DataTable } from '../../../organisms';
import type { DataTableColumn } from '../../../organisms';
import type { Order, OrderStatus } from '../../../../types/domain';
import { formatDue } from '../../../../lib/dates';
import { parcelCount, useSupplierScope } from '../supplierScope';
import styles from './Consignments.module.css';

/** "All" is not a status, so the filter carries it separately. */
type StatusFilter = OrderStatus | 'all';

const STATUS_OPTIONS: { value: StatusFilter; label: string }[] = [
  { value: 'all', label: 'Every status' },
  { value: 'booked', label: 'Awaiting collection' },
  { value: 'collected', label: 'Collected' },
  { value: 'in-transit', label: 'In transit' },
  { value: 'delivered', label: 'Delivered' },
  { value: 'failed', label: 'Failed' },
];

/**
 * The supplier's landing screen (UR-03 / SR-03).
 *
 * Every consignment this account has handed over, with where each one has got
 * to. The list is scoped to the signed-in contact's own supplier account and
 * to nothing else, which is the visible half of role-based access (SR-18):
 * another supplier's work is not filtered out of view here, it is never
 * gathered in the first place.
 */
export function Consignments() {
  const { state, supplier, orders } = useSupplierScope();
  const [status, setStatus] = useState<StatusFilter>('all');
  const [query, setQuery] = useState('');

  if (!supplier) {
    return (
      <div className={styles.page}>
        <Heading level={1}>Consignments</Heading>
        <Alert tone="warning" title="This account is not linked to a supplier" headingLevel={2}>
          <Text as="p">
            Consignments are only ever shown to the supplier who raised them. The account you
            are signed in with is not linked to a supplier record, so there is nothing here to
            show you. Sign in as a supplier contact, or ask an administrator to link the
            account.
          </Text>
        </Alert>
      </div>
    );
  }

  const customerName = (order: Order) =>
    state.customers.find(customer => customer.id === order.customerId)?.name ??
    'Awaiting allocation';

  const needle = query.trim().toLowerCase();
  const rows = orders.filter(order => {
    if (status !== 'all' && order.status !== status) return false;
    if (!needle) return true;
    return [order.reference, order.delivery.town, order.delivery.postcode, customerName(order)]
      .join(' ')
      .toLowerCase()
      .includes(needle);
  });

  const countOf = (match: (order: Order) => boolean) => String(orders.filter(match).length);

  const columns: DataTableColumn<Order>[] = [
    {
      key: 'reference',
      header: 'Consignment',
      rowHeader: true,
      sortValue: order => order.reference,
      render: order => (
        <Text as="span" size="sm" className={styles.reference}>
          {order.reference}
        </Text>
      ),
    },
    {
      key: 'destination',
      header: 'Delivering to',
      sortValue: order => customerName(order),
      render: order => (
        <span className={styles.destination}>
          <Text as="span" size="sm">
            {customerName(order)}
          </Text>
          <Text as="span" size="sm" tone="muted">
            {`${order.delivery.town} ${order.delivery.postcode}`}
          </Text>
        </span>
      ),
    },
    {
      key: 'parcels',
      header: 'Parcels',
      align: 'end',
      sortValue: order => order.parcels.length,
      render: order => String(order.parcels.length),
    },
    {
      key: 'status',
      header: 'Status',
      sortValue: order => order.status,
      render: order => <StatusPill status={order.status} />,
    },
    {
      key: 'booked',
      header: 'Handed over',
      sortValue: order => order.bookedAt,
      render: order => (
        <Text as="span" size="sm" className={styles.date}>
          {formatDue(order.bookedAt)}
        </Text>
      ),
    },
    {
      key: 'due',
      header: 'Due',
      sortValue: order => order.dueAt,
      render: order => (
        <Text as="span" size="sm" className={styles.date}>
          {formatDue(order.dueAt)}
        </Text>
      ),
    },
    {
      key: 'labels',
      header: 'Labels',
      align: 'end',
      render: order => (
        <Link
          to={`/supplier/labels?consignment=${order.id}`}
          icon="download"
          standalone
          className={styles.rowAction}
        >
          View labels
          <VisuallyHidden>{` for ${order.reference}`}</VisuallyHidden>
        </Link>
      ),
    },
  ];

  return (
    <div className={styles.page}>
      <div className={styles.intro}>
        <div className={styles.heading}>
          <Heading level={1}>Consignments</Heading>
          <Text as="p" tone="muted">
            {`Everything ${supplier.name} has handed over, and where each consignment has got to.`}
          </Text>
          <Text as="p" size="sm" tone="muted" className={styles.scope}>
            {`Account ${supplier.account}, ${supplier.address.town} ${supplier.address.postcode}. You are shown consignments raised under this account only; other suppliers' work is never gathered for this screen.`}
          </Text>
        </div>
        <div className={styles.actions}>
          <Link to="/supplier/pickup" icon="clock" standalone>
            Arrange a collection
          </Link>
          <Link to="/supplier/labels" icon="download" standalone>
            Print labels
          </Link>
        </div>
      </div>

      <div className={styles.stats}>
        <StatCard
          headingLevel={2}
          label="Your consignments"
          value={String(orders.length)}
          unit="in total"
          icon="parcel"
        />
        <StatCard
          headingLevel={2}
          label="Awaiting collection"
          value={countOf(order => order.status === 'booked')}
          unit="consignments"
          icon="clock"
        />
        <StatCard
          headingLevel={2}
          label="On the road"
          value={countOf(order => order.status === 'collected' || order.status === 'in-transit')}
          unit="consignments"
          icon="van"
        />
        <StatCard
          headingLevel={2}
          label="Delivered"
          value={countOf(order => order.status === 'delivered')}
          unit="consignments"
          icon="tick"
        />
      </div>

      {/* The search belongs with the consignments it searches, as on the board. */}
      <DataTable
        caption={`Consignments raised under ${supplier.name}, account ${supplier.account}`}
        toolbar={
          <div className={styles.filters}>
            <SearchField
              id="consignments-search"
              label="Search your consignments"
              hint="Search by consignment reference, by customer or by delivery town."
              className={styles.search}
              value={query}
              onValueChange={setQuery}
              onSearch={setQuery}
              buttonLabel="Search"
            />
            <Select
              id="consignments-status"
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
        emptyTitle="No consignments match those filters"
        emptyDescription="Clear the search box or choose every status, and your consignments will come back."
      />
      <Text as="p" size="sm" tone="muted">
        {`${parcelCount(orders)} parcels across ${orders.length} consignments on this account.`}
      </Text>
    </div>
  );
}
