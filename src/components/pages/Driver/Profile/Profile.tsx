import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button, Heading, Text } from '../../../atoms';
import { ConfirmDialog, DataPair } from '../../../molecules';
import type { DriverAction } from '../../../templates';
import { useStore } from '../../../../store/storeContext';
import { CONTROL_ROOM, useDriverActions, useDriverContext } from '../driverPage';
import styles from './Profile.module.css';

/**
 * The driver's own screen: who they are, what the day amounts to, and the two
 * things that are theirs rather than the round's, ringing the control room,
 * and signing out.
 *
 * It exists because the cab screens carry no navigation of their own. Every
 * other screen here is about the work; there was nowhere a driver could see
 * their own details or leave the session, and the bottom bar's third slot was
 * spent on a problem report that belongs to a stop rather than to the run.
 *
 * The call is a confirmation rather than a `tel:` link, for the same reason as
 * everywhere else in this prototype: nothing here places a real call.
 */
export function Profile() {
  const { state, dispatch } = useStore();
  const { route } = useDriverContext();
  const navigate = useNavigate();
  const [calling, setCalling] = useState(false);
  const [signingOut, setSigningOut] = useState(false);

  const user = state.users.find(candidate => candidate.id === state.session?.userId);
  const driver = state.drivers.find(candidate => candidate.id === user?.linkedId);
  const vehicle = state.vehicles.find(candidate => candidate.id === driver?.vehicleId);

  const stops = route?.stops ?? [];
  const done = stops.filter(stop => stop.completed).length;
  const outstanding = stops.length - done;

  // Everything ever put against this driver, not just today's round.
  const totalOrders = state.orders.filter(order => order.driverId === driver?.id).length;

  const actions = useMemo<DriverAction[]>(
    () => [
      {
        label: 'Back to the run',
        icon: 'arrow-left',
        variant: 'primary',
        onClick: () => navigate('/driver'),
      },
    ],
    [navigate],
  );

  useDriverActions(actions);

  return (
    <section className={styles.page}>
      <Heading level={1} size="xl">
        Your details
      </Heading>

      <div className={styles.panel}>
        <Heading level={2} size="lg">
          {driver?.name ?? user?.name ?? 'Driver'}
        </Heading>
        <dl className={styles.facts}>
          <DataPair term="Vehicle" mono>
            {vehicle ? `${vehicle.registration}, ${vehicle.type}` : 'Not allocated'}
          </DataPair>
          <DataPair term="Your number" mono>
            {driver?.phone ?? 'Not recorded'}
          </DataPair>
          <DataPair term="Run today" mono>
            {route?.reference ?? 'No run assigned'}
          </DataPair>
          <DataPair term="Hours driven today">
            {driver ? `${driver.hoursToday} of 9` : 'Not recorded'}
          </DataPair>
        </dl>
        <Text as="p" size="sm" tone="muted">
          Nine hours is the daily driving limit. The office plans against it, and a run is
          never allocated that would take you past it.
        </Text>
      </div>

      <div className={styles.panel}>
        <Heading level={2} size="lg">
          Your deliveries
        </Heading>
        <div className={styles.figures}>
          <div className={styles.figure}>
            <span className={styles.value}>{String(totalOrders)}</span>
            <Text as="span" size="sm" tone="muted">
              deliveries in total
            </Text>
          </div>
          <div className={styles.figure}>
            <span className={styles.value}>{String(done)}</span>
            <Text as="span" size="sm" tone="muted">
              done on this run
            </Text>
          </div>
          <div className={styles.figure}>
            <span className={styles.value}>{String(outstanding)}</span>
            <Text as="span" size="sm" tone="muted">
              still to do
            </Text>
          </div>
        </div>
      </div>

      <div className={styles.panel}>
        <Heading level={2} size="lg">
          Help and sign out
        </Heading>
        <div className={styles.actions}>
          <Button size="touch" icon="phone" onClick={() => setCalling(true)}>
            Call the control room
          </Button>
          <Button
            size="touch"
            variant="secondary"
            icon="user"
            onClick={() => setSigningOut(true)}
          >
            Sign out
          </Button>
        </div>
        <Text as="p" size="sm" tone="muted">
          {`The control room is on ${CONTROL_ROOM}. Ring them for anything the screens here cannot settle.`}
        </Text>
      </div>

      <ConfirmDialog
        open={calling}
        title="Call the control room?"
        description={`This would dial ${CONTROL_ROOM}. Nothing is dialled in the prototype.`}
        confirmLabel="Call"
        cancelLabel="Not now"
        onConfirm={() => setCalling(false)}
        onCancel={() => setCalling(false)}
      />

      <ConfirmDialog
        open={signingOut}
        title="Sign out of the cab?"
        description="You will be taken back to the sign-in screen. Nothing on the run is lost."
        confirmLabel="Sign out"
        cancelLabel="Stay signed in"
        tone="danger"
        onConfirm={() => {
          dispatch({ type: 'logout' });
          navigate('/login');
        }}
        onCancel={() => setSigningOut(false)}
      />
    </section>
  );
}
