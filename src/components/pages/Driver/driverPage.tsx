import { useEffect } from 'react';
import { useOutletContext, useParams } from 'react-router-dom';
import { Link } from '../../atoms';
import { EmptyState } from '../../molecules';
import type { DriverAction } from '../../templates';
import type { DriverShellContext } from '../../../routes/DriverLayout';
import { useStore } from '../../../store/storeContext';
import type { Customer, DeliveryRoute, Order, RouteStop } from '../../../types/domain';

/**
 * Shared plumbing for the four in-cab screens.
 *
 * Each driver screen resolves the same three things, the run, the stop being
 * worked and the bottom action bar, so they are settled once here rather
 * than four times over.
 */

/**
 * The moment written onto anything the driver captures. Fixed, so the
 * prototype never reads the clock and two runs of the walkthrough produce
 * identical data.
 */
export const CAPTURED_AT = '2026-08-28T14:20:00.000Z';

/** The number shown beside the control room call. */
export const CONTROL_ROOM = '0118 496 0999';

/** The run, the next stop and the hook for replacing the bottom bar. */
export function useDriverContext(): DriverShellContext {
  return useOutletContext<DriverShellContext>();
}

/**
 * Puts this screen's own controls in the bottom bar, and hands the default
 * bar back when the screen closes. Pass a memoised array: the effect re-runs
 * whenever the reference changes.
 *
 * While the vehicle is moving `DriverShell` unmounts the screen entirely, so
 * this unhooks itself and the bar disappears with it.
 */
export function useDriverActions(actions: DriverAction[] | null): void {
  const { setActions } = useDriverContext();

  useEffect(() => {
    setActions(actions);
    return () => setActions(null);
  }, [actions, setActions]);
}

export type ResolvedStop = {
  /** The `:id` from the address, whether or not it matched anything. */
  orderId?: string;
  route?: DeliveryRoute;
  order?: Order;
  stop?: RouteStop;
  customer?: Customer;
};

/**
 * Resolves `/driver/…/:id` against the run the driver is on. Every field is
 * optional on purpose: a stale link or a mistyped address must land on an
 * explanation, not a blank screen or a thrown error.
 */
export function useResolvedStop(): ResolvedStop {
  const { id } = useParams();
  const { state } = useStore();
  const { route } = useDriverContext();

  const order = state.orders.find(candidate => candidate.id === id);
  const stop = route?.stops.find(candidate => candidate.orderId === id);
  const customer = state.customers.find(candidate => candidate.id === order?.customerId);

  return { orderId: id, route, order, stop, customer };
}

/** What a driver screen shows when the address does not match a stop. */
export function StopNotFound({ orderId }: { orderId?: string }) {
  return (
    <EmptyState
      icon="pin"
      headingLevel={2}
      title="That stop is not on this run"
      description={
        orderId
          ? `Nothing on today's run matches ${orderId}. Open the run sheet and choose a stop from the list.`
          : "No stop was named in the address. Open the run sheet and choose a stop from the list."
      }
      action={
        <Link to="/driver" standalone icon="route">
          Back to the run sheet
        </Link>
      }
    />
  );
}

/** "3 parcels", and "1 parcel" without the bracketed plural. */
export function parcelCount(count: number): string {
  return count === 1 ? '1 parcel' : `${count} parcels`;
}

/** The full delivery address on one line, for a heading or a summary. */
export function addressLines(order: Order): string[] {
  return [order.delivery.line1, order.delivery.line2, `${order.delivery.town} ${order.delivery.postcode}`]
    .filter(Boolean) as string[];
}
