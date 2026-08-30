import { useState } from 'react';
import { Heading, Select, Text } from '../../../atoms';
import { Alert, DataPair, MapPanel } from '../../../molecules';
import type { MapMarker } from '../../../molecules';
import { RouteBuilder } from '../../../organisms';
import type { RouteBuilderStop } from '../../../organisms';
import { useStore } from '../../../../store/storeContext';
import styles from './RouteBuilderPage.module.css';

/**
 * Organising the day's runs, stop by stop (UR-09 / SR-09).
 *
 * Stops are reordered with Move up and Move down. No drag interaction is
 * offered anywhere on this screen, which is how WCAG 2.2 SC 2.5.7 is met here
 *, by construction rather than by a keyboard alternative bolted onto a drag
 * handle. Focus stays on a real control after every move.
 *
 * Saving writes the new sequence back to the run in the store, so the order
 * survives leaving the screen and shows up on the driver's run sheet.
 */
export function RouteBuilderPage() {
  const { state, dispatch } = useStore();
  const [routeId, setRouteId] = useState(state.routes[0]?.id ?? '');
  const [saved, setSaved] = useState<string | null>(null);

  const route = state.routes.find(candidate => candidate.id === routeId) ?? state.routes[0];
  const driver = state.drivers.find(candidate => candidate.id === route?.driverId);
  const vehicle = state.vehicles.find(candidate => candidate.id === driver?.vehicleId);

  const orderById = new Map(state.orders.map(order => [order.id, order]));

  /** The next stop the van is heading for, so the map can single it out. */
  const firstOpenSequence = (route?.stops ?? [])
    .filter(stop => !stop.completed)
    .sort((a, b) => a.sequence - b.sequence)[0]?.sequence;

  const stops: RouteBuilderStop[] = (route?.stops ?? []).flatMap(stop => {
    const order = orderById.get(stop.orderId);
    if (!order) return [];
    return [
      {
        orderId: order.id,
        reference: order.reference,
        address: order.delivery,
        eta: stop.eta,
      },
    ];
  });

  /*
   * Where each stop is drawn on the map.
   *
   * The maps are static pictures rather than a map service, so there are no
   * coordinates to plot against. Positions are derived from the stop's place
   * in the run and spread across the frame, so the run reads as a route
   * worked in order rather than as a heap of pins. Deterministic, so the same
   * run always draws the same way, and illustrative, which the line beneath
   * the map says outright rather than leaving a planner to assume otherwise.
   */
  const markers: MapMarker[] = (route?.stops ?? []).flatMap(stop => {
    const order = orderById.get(stop.orderId);
    if (!order) return [];
    const index = stop.sequence - 1;
    const span = Math.max(1, (route?.stops.length ?? 1) - 1);
    const isNext = !stop.completed && stop.sequence === firstOpenSequence;
    return [
      {
        x: 18 + (64 * index) / span,
        y: 46 + 20 * Math.sin(index * 1.3),
        badge: stop.sequence,
        tone: stop.completed ? ('done' as const) : isNext ? ('next' as const) : ('default' as const),
        label:
          `Stop ${stop.sequence}: ${order.delivery.line1}, ${order.delivery.town} ` +
          `${order.delivery.postcode}. ${order.reference}, due ${stop.eta}. ` +
          `${stop.completed ? 'Done.' : 'Still open.'}`,
      },
    ];
  });

  const options = state.routes.map(candidate => {
    const name = state.drivers.find(d => d.id === candidate.driverId)?.name ?? 'Unallocated';
    return { value: candidate.id, label: `${candidate.reference}, ${name}` };
  });

  return (
    <div className={styles.page}>
      <div className={styles.heading}>
        <Heading level={1}>Routes</Heading>
        <Text as="p" tone="muted">
          The day&rsquo;s runs, and the order the stops are worked in. Choose a run, put the stops
          in order, then save.
        </Text>
      </div>

      <div className={styles.chooser}>
        <Select
          id="route-chooser"
          label="Which run are you organising?"
          className={styles.chooserField}
          value={route?.id ?? ''}
          options={options}
          onChange={event => {
            setRouteId(event.target.value);
            setSaved(null);
          }}
        />
        <dl className={styles.summary}>
          <DataPair term="Driver">{driver?.name ?? 'Not allocated'}</DataPair>
          <DataPair term="Vehicle" mono>
            {vehicle?.registration ?? 'Not allocated'}
          </DataPair>
          <DataPair term="Stops">
            {stops.length === 1 ? '1 stop' : `${stops.length} stops`}
          </DataPair>
          <DataPair term="Left the depot">
            {route?.startedAt ? 'Yes, the run is under way' : 'No, still at the depot'}
          </DataPair>
        </dl>
      </div>

      {saved ? (
        <Alert tone="success" title={saved} headingLevel={2} onDismiss={() => setSaved(null)} />
      ) : null}

      <div className={styles.columns}>
        {route ? (
          <RouteBuilder
            key={route.id}
            routeReference={route.reference}
            stops={stops}
            onSave={orderIds => {
              dispatch({ type: 'reorder-stops', routeId: route.id, orderIds });
              setSaved(
                `Stop order saved, ${route.reference} now runs in ${orderIds.length} stops.`,
              );
            }}
          />
        ) : null}

        <aside className={styles.aside}>
          <Heading level={2} size="lg">
            The area this run covers
          </Heading>
          <MapPanel
            image="london-overview"
            alt={`The area covered by run ${route?.reference ?? 'today'}, west of London.`}
            caption={route ? `Run ${route.reference}` : undefined}
            markers={markers}
          />
          <Text as="p" size="sm" tone="muted">
            Numbered in the order the stops are worked. Green is done, red is the next drop.
            The pins show the sequence, not surveyed positions: these are static maps, not a
            live map service.
          </Text>
        </aside>
      </div>
    </div>
  );
}
