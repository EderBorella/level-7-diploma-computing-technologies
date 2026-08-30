import { useState } from 'react';
import { useParams } from 'react-router-dom';
import { Button, Heading, Link, Select, StatusPill, Text } from '../../../atoms';
import { Alert, Breadcrumb, DataPair, EmptyState, MapPanel } from '../../../molecules';
import { OrderForm, recipientLabel } from '../../../organisms';
import type { OrderFormValues } from '../../../organisms';
import { useStore } from '../../../../store/storeContext';
import type { Order, OrderStatus, Parcel } from '../../../../types/domain';
import { formatDue, formatDueAt } from '../../../../lib/dates';
import { counterpartyName } from '../parties';
import { reasonLabel } from '../../Management/analytics';
import styles from './BookingDetail.module.css';

const STATUS_OPTIONS: { value: OrderStatus; label: string }[] = [
  { value: 'booked', label: 'Booked' },
  { value: 'collected', label: 'Collected' },
  { value: 'in-transit', label: 'In transit' },
  { value: 'delivered', label: 'Delivered' },
  { value: 'failed', label: 'Failed' },
];

/** "14 Cranmer Road, Kingston upon Thames, KT2 6HZ" on one line. */
function oneLine(order: Order, which: 'collection' | 'delivery'): string {
  const address = order[which];
  return [address.line1, address.line2, address.town, address.postcode]
    .filter(Boolean)
    .join(', ');
}

/**
 * Everything held against one booking, and the way to amend it (UR-07 / SR-07).
 *
 * The screen reads first and edits second: the facts are a description list,
 * and Amend swaps the panel for the same form the booking was taken on. Three
 * clicks from the board, row, Amend, Save changes.
 */
export function BookingDetail() {
  const { id } = useParams();
  const { state, dispatch } = useStore();
  const [amending, setAmending] = useState(false);
  const [saved, setSaved] = useState<string | null>(null);

  const order = state.orders.find(candidate => candidate.id === id);

  if (!order) {
    return (
      <div className={styles.page}>
        <Breadcrumb items={[{ label: 'Active deliveries', to: '/admin' }, { label: 'Booking' }]} />
        <Heading level={1}>Booking not found</Heading>
        <EmptyState
          icon="parcel"
          title="There is no booking with that reference"
          description="It may have been reset with the demo data. Go back to the board and pick a booking from there."
          headingLevel={2}
          action={
            <Link to="/admin" icon="parcel" standalone>
              Back to active deliveries
            </Link>
          }
        />
      </div>
    );
  }

  const customer = state.customers.find(candidate => candidate.id === order.customerId);
  const supplier = state.suppliers.find(candidate => candidate.id === order.supplierId);
  const driver = state.drivers.find(candidate => candidate.id === order.driverId);
  // Everything reported against this booking, newest first. SR-16 puts these in
  // front of an administrator, not only in front of management.
  const problems = state.exceptions.filter(exception => exception.orderId === order.id);
  const route = state.routes.find(candidate => candidate.id === order.routeId);

  const amend = (values: OrderFormValues) => {
    const count = Math.max(1, Math.min(20, Math.round(values.parcelCount) || 1));
    const parcels: Parcel[] = Array.from({ length: count }, (_, index) => {
      const existing = order.parcels[index];
      return {
        id: existing?.id ?? `${order.id}-pcl-${index + 1}`,
        reference: existing?.reference ?? `${order.reference}-${index + 1}`,
        weightKg: existing?.weightKg ?? 5,
        description: values.description.trim() || existing?.description || 'General goods',
      } satisfies Parcel;
    });

    dispatch({
      type: 'update-order',
      orderId: order.id,
      patch: {
        customerId: values.customerId || order.customerId,
        supplierId: values.supplierId || undefined,
        collection: { ...values.collection },
        delivery: { ...values.delivery },
        parcels,
        dueAt: values.dueAt ? `${values.dueAt}T16:00:00.000Z` : order.dueAt,
      },
    });

    setAmending(false);
    setSaved(`Booking amended, ${order.reference}`);
  };

  const changeStatus = (status: OrderStatus) => {
    dispatch({ type: 'set-order-status', orderId: order.id, status });
    setSaved(`Status changed, ${order.reference} is now ${status.replace('-', ' ')}.`);
  };

  return (
    <div className={styles.page}>
      <Breadcrumb
        items={[
          { label: 'Active deliveries', to: '/admin' },
          { label: order.reference },
        ]}
      />

      <div className={styles.intro}>
        <div className={styles.heading}>
          <Heading level={1}>{`Booking ${order.reference}`}</Heading>
          <Text as="p" tone="muted">
            {`For ${counterpartyName(order, state.customers, state.suppliers)}, due ${formatDue(order.dueAt)}.`}
          </Text>
        </div>
        <div className={styles.actions}>
          <StatusPill status={order.status} />
          {amending ? null : (
            <Button icon="signature" onClick={() => setAmending(true)}>
              Amend
            </Button>
          )}
          <Link to={`/admin/assign/${order.id}`} icon="van" standalone>
            {order.driverId ? 'Change driver' : 'Assign driver'}
          </Link>
        </div>
      </div>

      {saved ? (
        <Alert tone="success" title={saved} headingLevel={2} onDismiss={() => setSaved(null)} />
      ) : null}

      <div className={styles.columns}>
        <div className={styles.panel}>
          {amending ? (
            <OrderForm
              mode="amend"
              order={order}
              customers={state.customers}
              suppliers={state.suppliers}
              onSubmit={amend}
              onCancel={() => setAmending(false)}
            />
          ) : (
            <>
              <Heading level={2} size="xl">
                Booking details
              </Heading>
              <dl className={styles.facts}>
                <DataPair term="Reference" mono>
                  {order.reference}
                </DataPair>
                <DataPair term="Customer">
                  {counterpartyName(order, state.customers, state.suppliers)}
                </DataPair>
                <DataPair term="Customer telephone" mono>
                  {customer?.phone ?? 'Not recorded'}
                </DataPair>
                <DataPair term="Collecting from">
                  {supplier?.name ?? 'The depot'}
                </DataPair>
                <DataPair term="Collection address">{oneLine(order, 'collection')}</DataPair>
                <DataPair term="Delivery address">{oneLine(order, 'delivery')}</DataPair>
                <DataPair term="Booked">{formatDue(order.bookedAt)}</DataPair>
                <DataPair term="Due">{formatDue(order.dueAt)}</DataPair>
                <DataPair term="Driver">{driver?.name ?? 'Not yet assigned'}</DataPair>
                <DataPair term="Run" mono>
                  {route?.reference ?? 'Not yet planned'}
                </DataPair>
              </dl>

              <Heading level={2} size="lg">
                {order.parcels.length === 1 ? 'The parcel' : `The ${order.parcels.length} parcels`}
              </Heading>
              <ul className={styles.parcels}>
                {order.parcels.map(parcel => (
                  <li key={parcel.id} className={styles.parcel}>
                    <Text as="span" weight="medium">
                      {parcel.description}
                    </Text>
                    <Text as="span" size="sm" tone="muted" mono>
                      {`${parcel.reference}, ${parcel.weightKg} kg`}
                    </Text>
                  </li>
                ))}
              </ul>

              {/*
                * The proof, where there is any. UR-10 asks an administrator to
                * monitor the documents against a delivery, and this is the only
                * document the system holds: until now it was captured by the
                * driver, shown back to the customer, and invisible to the office.
                */}
              <Heading level={2} size="lg">
                Proof of delivery
              </Heading>
              {order.pod ? (
                <dl className={styles.facts}>
                  <DataPair term="Taken by">{recipientLabel(order.pod.recipientKind)}</DataPair>
                  <DataPair term="Note">{order.pod.recipientNote ?? 'None recorded'}</DataPair>
                  <DataPair term="Signed for at">{formatDueAt(order.pod.capturedAt)}</DataPair>
                  <DataPair term="Signature">
                    {order.pod.signatureDataUrl ? 'Captured' : 'Not given'}
                  </DataPair>
                  <DataPair term="Photograph">
                    {order.pod.photoPlaceholder ? 'Taken at the door' : 'None'}
                  </DataPair>
                </dl>
              ) : (
                <Text as="p" tone="muted">
                  {order.status === 'failed'
                    ? 'None. This delivery was not completed.'
                    : 'None yet. Proof is recorded by the driver when the parcel is handed over.'}
                </Text>
              )}

              {/*
                * Problems reported against this booking (UR-17 / SR-16). The
                * administrator sees them; settling one stays with management, so
                * this is a record rather than a queue.
                */}
              <Heading level={2} size="lg">
                {problems.length === 1 ? 'Problem reported' : `Problems reported (${problems.length})`}
              </Heading>
              {problems.length > 0 ? (
                <ul className={styles.parcels}>
                  {problems.map(problem => (
                    <li key={problem.id} className={styles.parcel}>
                      <Text as="span" weight="medium">
                        {`${reasonLabel(problem.reason)}${problem.resolved ? ', settled' : ', still open'}`}
                      </Text>
                      <Text as="span" size="sm" tone="muted">
                        {`Raised by the ${problem.raisedBy} on ${formatDueAt(problem.raisedAt)}.${problem.note ? ` ${problem.note}` : ''}`}
                      </Text>
                    </li>
                  ))}
                </ul>
              ) : (
                <Text as="p" tone="muted">
                  Nothing has been reported against this booking.
                </Text>
              )}
            </>
          )}
        </div>

        <div className={styles.panel}>
          <Heading level={2} size="lg">
            Where it is going
          </Heading>
          <MapPanel
            image="stop-closeup"
            alt={`The delivery address for ${order.reference}, ${oneLine(order, 'delivery')}.`}
            caption={`${order.delivery.town} ${order.delivery.postcode}`}
            markers={[
              {
                // The middle of a static picture, not a surveyed position.
                x: 50,
                y: 50,
                tone: order.status === 'delivered' ? 'done' : 'next',
                label: `Delivery point: ${oneLine(order, 'delivery')}`,
              },
            ]}
          />

          <Heading level={2} size="lg">
            Change the status
          </Heading>
          <Text as="p" size="sm" tone="muted">
            Used when a booking is settled by telephone rather than by the driver&rsquo;s handset.
          </Text>
          <div className={styles.statusChange}>
            <Select
              id="booking-status"
              label="Status"
              className={styles.statusField}
              value={order.status}
              options={STATUS_OPTIONS}
              onChange={event => changeStatus(event.target.value as OrderStatus)}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
