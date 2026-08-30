import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Annotation, Button, Heading, StatusPill, Text } from '../../../atoms';
import type { IconName } from '../../../atoms';
import { Alert, DataPair, MapPanel } from '../../../molecules';
import type { DriverAction } from '../../../templates';
import { useStore } from '../../../../store/storeContext';
import type { OrderStatus } from '../../../../types/domain';
import {
  addressLines,
  parcelCount,
  StopNotFound,
  useDriverActions,
  useResolvedStop,
} from '../driverPage';
import styles from './StopDetail.module.css';

/**
 * One stop, open on the screen while the driver is parked outside it.
 *
 * The address is the largest thing on the screen, because it is what is being
 * checked against a door number in poor light. Underneath it sit the close-up
 * map, the parcels to hand over and the three things a driver does at a door:
 * mark it delivered, report a problem, or ring the customer. Each is a
 * touch-sized control in the bar at the foot of the screen.
 *
 * "Start leg" puts the vehicle into motion, which withdraws every control on
 * this screen until the handbrake goes on again.
 *
 * Traces UR-15 (the driver works a stop) and SR-14.
 */
export function StopDetail() {
  const { dispatch } = useStore();
  const navigate = useNavigate();
  const { orderId, order, stop, customer } = useResolvedStop();
  const [calling, setCalling] = useState(false);

  const done = Boolean(stop?.completed);
  const id = order?.id;

  /*
   * The states still ahead of this parcel, in order. A booked parcel can be
   * collected or, if the driver is already away, put straight on the road; a
   * collected one can only go on the road next.
   */
  const next = ((): { status: OrderStatus; label: string; icon: IconName }[] => {
    if (order?.status === 'booked') {
      return [
        { status: 'collected', label: 'Picked up', icon: 'parcel' },
        { status: 'in-transit', label: 'On the way', icon: 'van' },
      ];
    }
    if (order?.status === 'collected') {
      return [{ status: 'in-transit', label: 'On the way', icon: 'van' }];
    }
    return [];
  })();

  const actions = useMemo<DriverAction[]>(
    () => [
      {
        // Once a stop is settled the same control amends the proof already
        // captured rather than pretending the drop has not happened.
        label: done ? 'Amend proof' : 'Delivered',
        icon: 'tick',
        variant: 'primary',
        disabled: !id,
        onClick: () => id && navigate(`/driver/pod/${id}`),
      },
      {
        label: 'Problem',
        icon: 'warning',
        disabled: !id,
        onClick: () => id && navigate(`/driver/exception/${id}`),
      },
      {
        label: 'Call',
        icon: 'phone',
        disabled: !customer,
        onClick: () => setCalling(true),
      },
      {
        // The way back out. Proof of delivery and the problem report both
        // offer one; this screen did not, so a driver who opened a stop to
        // check an address could only leave it through the browser's own back
        // button, which is not a control the cab screens should rely on.
        label: 'Back to the run',
        icon: 'arrow-left',
        onClick: () => navigate('/driver'),
      },
    ],
    [done, id, customer, navigate],
  );

  useDriverActions(actions);

  if (!order) {
    return <StopNotFound orderId={orderId} />;
  }

  const lines = addressLines(order);

  return (
    <section className={styles.stop}>
      <Heading level={1} size="xl">
        {stop ? `Stop ${stop.sequence}` : 'Stop'}
      </Heading>

      <Annotation block>
        Kerbside screen. The address is set large because it is read against a
        door number; every control below is at least 48px in both directions.
      </Annotation>

      <div className={styles.address}>
        <Heading level={2} size="2xl" className={styles.addressLine}>
          {lines[0]}
        </Heading>
        {lines.slice(1).map((line, index) => (
          <Text
            key={line}
            as="p"
            size="lg"
            mono={index === lines.length - 2}
            className={styles.addressRest}
          >
            {line}
          </Text>
        ))}
      </div>

      <div className={styles.status}>
        <StatusPill status={order.status} />
        <Text as="span" size="sm" tone="muted">
          {done ? 'This stop is settled.' : 'This stop is still open.'}
        </Text>
      </div>

      {/*
        * Moving the parcel along (UR-15 / SR-14).
        *
        * The requirement names four states and the cab could only reach two of
        * them: delivered, by capturing proof, and failed, by reporting a
        * problem. Collected and on the way had no control at all, so a driver
        * could not say a parcel was on board.
        *
        * They sit here rather than in the bottom bar because they belong to
        * this parcel, not to the screen, and because the bar's four slots are
        * already spoken for by the things a driver does at a door. Each is a
        * step forward only: a stop never goes backwards from this screen, which
        * is the office's job through the booking.
        */}
      {!done && next.length > 0 ? (
        <div className={styles.progress}>
          <Text as="span" size="sm" weight="medium">
            Where is this parcel?
          </Text>
          <div className={styles.progressActions}>
            {next.map(step => (
              <Button
                key={step.status}
                size="touch"
                variant="secondary"
                icon={step.icon}
                onClick={() =>
                  id && dispatch({ type: 'set-order-status', orderId: id, status: step.status })
                }
              >
                {step.label}
              </Button>
            ))}
          </div>
        </div>
      ) : null}

      <MapPanel
        image="stop-closeup"
        alt={`Close-up map of ${order.delivery.line1}, ${order.delivery.town}`}
        caption={`${order.reference}, ${order.delivery.postcode}`}
        markers={[
          {
            // The middle of a static picture, not a surveyed position.
            x: 50,
            y: 50,
            tone: done ? 'done' : 'next',
            label: `This stop: ${order.delivery.line1}, ${order.delivery.town} ${order.delivery.postcode}`,
          },
        ]}
      />

      <dl className={styles.facts}>
        <DataPair term="Order reference" mono>
          {order.reference}
        </DataPair>
        <DataPair term="Due">{stop ? stop.eta : 'Not sequenced on this run'}</DataPair>
        <DataPair term="Parcels to hand over">{parcelCount(order.parcels.length)}</DataPair>
        <DataPair term="Recipient">{customer?.name ?? 'Not recorded'}</DataPair>
        <DataPair term="Telephone" mono>
          {customer?.phone ?? 'Not recorded'}
        </DataPair>
      </dl>

      <div className={styles.parcels}>
        <Heading level={2} size="lg">
          What is on board
        </Heading>
        <ul className={styles.parcelList}>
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
      </div>

      {calling ? (
        <Alert tone="info" headingLevel={2} title={`Calling ${customer?.name ?? 'the recipient'}`}>
          <Text as="p" mono>
            {customer?.phone ?? 'Number not recorded'}
          </Text>
          <Annotation block>
            Mocked for the prototype: no call is placed and no number is dialled.
          </Annotation>
        </Alert>
      ) : null}

      <div className={styles.leg}>
        <Button
          size="touch"
          variant="secondary"
          icon="van"
          fullWidth
          onClick={() => dispatch({ type: 'set-motion', motion: 'in-motion' })}
        >
          Start leg
        </Button>
        <Text as="p" size="sm" tone="muted">
          Press this as you pull away. The screen drops to summary only until you stop.
        </Text>
      </div>
    </section>
  );
}
