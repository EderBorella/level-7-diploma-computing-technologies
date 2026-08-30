import { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Annotation, Heading, Text } from '../../../atoms';
import { Alert, EmptyState } from '../../../molecules';
import { RunStopList } from '../../../organisms';
import type { DriverAction } from '../../../templates';
import { useStore } from '../../../../store/storeContext';
import { CAPTURED_AT, useDriverActions, useDriverContext } from '../driverPage';

/**
 * The driver's landing screen: the run they are on, what is left of it, and
 * every stop in the order it is to be driven.
 *
 * Nothing on this screen is typed. The run sheet is a list of large cards -
 * each one a single tap target sized for the kerbside, and the three
 * controls at the foot of the screen sit where a thumb reaches without
 * regripping the handset.
 *
 * Traces UR-14 (the driver sees the day's run) and SR-13.
 */
export function TodaysRun() {
  const { state, dispatch } = useStore();
  const { route, nextOrder } = useDriverContext();
  const navigate = useNavigate();

  const started = Boolean(route?.startedAt);
  const remaining = route?.stops.filter(stop => !stop.completed).length ?? 0;
  const routeId = route?.id;
  const nextOrderId = nextOrder?.id;

  const actions = useMemo<DriverAction[]>(
    () => [
      {
        // Starting the run puts the vehicle in motion, which is what actually
        // happens next: the screen drops to summary only until the driver
        // stops again.
        label: started ? 'Run started' : 'Start run',
        icon: 'route',
        variant: 'primary',
        disabled: started || !routeId,
        onClick: () =>
          routeId && dispatch({ type: 'start-run', routeId, startedAt: CAPTURED_AT }),
      },
      {
        label: 'Next stop',
        icon: 'pin',
        disabled: !nextOrderId,
        onClick: () => nextOrderId && navigate(`/driver/stop/${nextOrderId}`),
      },
      {
        // A problem belongs to a stop, not to the run: reporting one from here
        // guessed which stop was meant. The slot now holds the driver's own
        // screen, which is also the only way out of the cab to a sign out.
        label: 'Profile',
        icon: 'user',
        onClick: () => navigate('/driver/profile'),
      },
    ],
    [started, routeId, nextOrderId, dispatch, navigate],
  );

  useDriverActions(actions);

  if (!route) {
    return (
      <section>
        <Heading level={1} size="xl">
          Today&rsquo;s run
        </Heading>
        <EmptyState
          icon="route"
          headingLevel={2}
          title="No run assigned to you today"
          description="The office has not put a run against your name. Call the control room and they will sort it out."
        />
      </section>
    );
  }

  return (
    <section>
      <Heading level={1} size="xl">
        Today&rsquo;s run
      </Heading>

      <Annotation block>
        Driver landing screen. Everything here is a tap: no field on any driver
        screen accepts typing.
      </Annotation>

      {started ? null : (
        <Alert tone="info" headingLevel={2} title="This run has not started yet">
          <Text as="p">
            Press <strong>Start run</strong> when you pull away. The screen drops to
            summary only while the vehicle is moving.
          </Text>
        </Alert>
      )}

      {remaining === 0 ? (
        <Alert tone="success" headingLevel={2} title="Every drop on this run is settled">
          <Text as="p">
            Nothing is outstanding. Head back to the depot, or call the control room
            if you have been given more work.
          </Text>
        </Alert>
      ) : null}

      <RunStopList
        route={route}
        orders={state.orders}
        headingLevel={2}
        hrefFor={orderId => `/driver/stop/${orderId}`}
      />
    </section>
  );
}
