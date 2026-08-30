import { useState } from 'react';
import { useParams } from 'react-router-dom';
import { Heading, Link, StatusPill, Text } from '../../../atoms';
import { Alert, Breadcrumb, DataPair, EmptyState } from '../../../molecules';
import { AssignDriverPanel } from '../../../organisms';
import { useStore } from '../../../../store/storeContext';
import { formatDue } from '../../../../lib/dates';
import { counterpartyName } from '../parties';
import styles from './AssignDriver.module.css';

/**
 * Putting a driver on a booking (UR-08 / SR-08).
 *
 * Hours already worked today are on every row, against the nine hour daily
 * driving limit, so the planner is never asked to make the choice blind. The
 * panel warns about a driver at the limit rather than hiding them, because the
 * decision (and the accountability for it) belongs to the planner.
 */
export function AssignDriver() {
  const { id } = useParams();
  const { state, dispatch } = useStore();
  const [assigned, setAssigned] = useState<string | null>(null);

  const order = state.orders.find(candidate => candidate.id === id);

  if (!order) {
    return (
      <div className={styles.page}>
        <Breadcrumb
          items={[{ label: 'Active deliveries', to: '/admin' }, { label: 'Assign a driver' }]}
        />
        <Heading level={1}>Assign a driver</Heading>
        <EmptyState
          icon="van"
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

  const party = counterpartyName(order, state.customers, state.suppliers);

  const assign = (driverId: string) => {
    const driver = state.drivers.find(candidate => candidate.id === driverId);
    dispatch({ type: 'assign-driver', orderId: order.id, driverId });
    setAssigned(driver?.name ?? 'the driver');
  };

  return (
    <div className={styles.page}>
      <Breadcrumb
        items={[
          { label: 'Active deliveries', to: '/admin' },
          { label: order.reference, to: `/admin/order/${order.id}` },
          { label: 'Assign a driver' },
        ]}
      />

      <div className={styles.heading}>
        <Heading level={1}>Assign a driver</Heading>
        <Text as="p" tone="muted">
          {`Choosing who takes ${order.reference} out today.`}
        </Text>
      </div>

      {assigned ? (
        <Alert
          tone="success"
          title={`Driver assigned, ${assigned} is on ${order.reference}`}
          headingLevel={2}
          action={
            <Link to={`/admin/order/${order.id}`} icon="parcel" standalone>
              Back to the booking
            </Link>
          }
        >
          <Text as="p" size="sm">
            The booking has moved out of the unplanned queue and onto the driver&rsquo;s run.
          </Text>
        </Alert>
      ) : null}

      <div className={styles.panel}>
        <Heading level={2} size="lg">
          The booking being assigned
        </Heading>
        <dl className={styles.facts}>
          <DataPair term="Reference" mono>
            {order.reference}
          </DataPair>
          <DataPair term="Customer">{party}</DataPair>
          <DataPair term="Delivering to">
            {`${order.delivery.line1}, ${order.delivery.town} ${order.delivery.postcode}`}
          </DataPair>
          <DataPair term="Parcels">
            {order.parcels.length === 1 ? '1 parcel' : `${order.parcels.length} parcels`}
          </DataPair>
          <DataPair term="Due">{formatDue(order.dueAt)}</DataPair>
          <DataPair term="Status">
            <StatusPill status={order.status} />
          </DataPair>
        </dl>
      </div>

      <AssignDriverPanel
        drivers={state.drivers}
        vehicles={state.vehicles}
        orderReference={order.reference}
        assignedDriverId={order.driverId}
        onAssign={assign}
      />
    </div>
  );
}
