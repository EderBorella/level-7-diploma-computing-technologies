import { useMemo } from 'react';
import { useStore } from '../../../store/storeContext';
import type {
  Customer,
  DeliveryRoute,
  Order,
  OrderStatus,
  RouteStop,
  StoreState,
  User,
} from '../../../types/domain';

/**
 * Shared plumbing for the four customer screens.
 *
 * The one rule every screen here obeys is in `useCustomerScope`: a customer
 * sees the orders on their own account and nothing else. Every list on these
 * screens is drawn from `scope.orders`, never from `state.orders`, so the
 * scoping cannot be forgotten one screen at a time.
 */

export type CustomerScope = {
  /** The signed-in user, when there is one. */
  user?: User;
  /** The account that user is attached to. */
  customer?: Customer;
  /** Only that account's orders. Newest booking first. */
  orders: Order[];
  /** Everything on the board, for counting only, never for listing. */
  totalOrderCount: number;
};

/**
 * Whose account is being looked at.
 *
 * Ordinarily that is the signed-in user's linked customer. Storybook renders
 * these screens with no session at all, so the demo customer stands in, the
 * screens are then showing one real account rather than everybody's work,
 * which is the point being demonstrated.
 */
function resolveUser(state: StoreState): User | undefined {
  const signedIn = state.users.find(candidate => candidate.id === state.session?.userId);
  if (signedIn?.role === 'customer') return signedIn;
  return state.users.find(candidate => candidate.role === 'customer' && candidate.isDemoLogin);
}

export function useCustomerScope(): CustomerScope {
  const { state } = useStore();

  return useMemo(() => {
    const user = resolveUser(state);
    const customer = state.customers.find(candidate => candidate.id === user?.linkedId);

    // No account, no orders. An unattached user is shown nothing rather than
    // everything, which is the safe way round to fail.
    const orders = customer
      ? state.orders
          .filter(order => order.customerId === customer.id)
          .slice()
          .sort((a, b) => b.bookedAt.localeCompare(a.bookedAt))
      : [];

    return { user, customer, orders, totalOrderCount: state.orders.length };
  }, [state]);
}

/** Work that has not finished yet, most advanced first. */
export function activeOrders(orders: Order[]): Order[] {
  const rank: Record<OrderStatus, number> = {
    'in-transit': 0,
    collected: 1,
    booked: 2,
    delivered: 3,
    failed: 3,
  };
  return orders
    .filter(order => order.status !== 'delivered' && order.status !== 'failed')
    .slice()
    .sort((a, b) => rank[a.status] - rank[b.status] || a.reference.localeCompare(b.reference));
}

/** 28/08/2026, a date the way it is written in the UK. */
export function formatUkDate(iso: string): string {
  const [date] = iso.split('T');
  const [year, month, day] = date.split('-');
  if (year && month && day) return `${day}/${month}/${year}`;
  return iso;
}

/**
 * The time held against a record, on the 24-hour clock.
 *
 * A seeded order carries a date and no time at all, and inventing "01:00" for
 * it, which is what reading midnight UTC through British Summer Time gives -
 * would read as a real appointment. So a date-only value has no time.
 */
export function formatUkTime(iso: string): string | undefined {
  return iso.includes('T') ? iso.slice(11, 16) : undefined;
}

/** The stop this order occupies on its run, when it has been planned onto one. */
export function findStop(
  routes: DeliveryRoute[],
  order: Order,
): { route: DeliveryRoute; stop: RouteStop } | undefined {
  for (const route of routes) {
    const stop = route.stops.find(candidate => candidate.orderId === order.id);
    if (stop) return { route, stop };
  }
  return undefined;
}

export type TimelineState = 'done' | 'current' | 'todo' | 'failed';

export type TimelineStep = {
  key: string;
  label: string;
  /** What has actually happened at this step, when anything has. */
  detail?: string;
  state: TimelineState;
};

const STEP_ORDER: OrderStatus[] = ['booked', 'collected', 'in-transit', 'delivered'];

/**
 * The four things that happen to a delivery, and where this one has got to.
 * A failed delivery keeps the steps it did reach and ends on "Not delivered",
 * so the reader can see how far it went before it went wrong.
 */
export function deliveryTimeline(order: Order, eta?: string): TimelineStep[] {
  const failed = order.status === 'failed';
  const reached = failed ? STEP_ORDER.indexOf('in-transit') : STEP_ORDER.indexOf(order.status);

  const labels: Record<OrderStatus, string> = {
    booked: 'Booking taken',
    collected: 'Collected',
    'in-transit': 'On its way',
    delivered: 'Delivered',
    failed: 'Not delivered',
  };

  const details: Record<string, string | undefined> = {
    booked: `${formatUkDate(order.bookedAt)}${
      formatUkTime(order.bookedAt) ? `, ${formatUkTime(order.bookedAt)}` : ''
    }`,
    collected: 'Picked up and on the van',
    'in-transit': eta ? `Expected about ${eta}` : 'Out for delivery today',
    delivered: order.deliveredAt
      ? `${formatUkDate(order.deliveredAt)}${
          formatUkTime(order.deliveredAt) ? `, ${formatUkTime(order.deliveredAt)}` : ''
        }`
      : undefined,
  };

  return STEP_ORDER.map((status, index) => {
    const last = index === STEP_ORDER.length - 1;
    if (failed && last) {
      return {
        key: 'failed',
        label: labels.failed,
        detail: 'The delivery could not be completed. We are in touch about it.',
        state: 'failed' as TimelineState,
      };
    }

    const state: TimelineState =
      index < reached ? 'done' : index === reached ? 'current' : 'todo';

    return {
      key: status,
      label: labels[status],
      detail: state === 'todo' ? undefined : details[status],
      state,
    };
  });
}

/** How each step reads when it is spoken rather than seen. */
export const TIMELINE_WORDS: Record<TimelineState, string> = {
  done: 'Done',
  current: 'Happening now',
  todo: 'Still to come',
  failed: 'Went wrong',
};

/** The outcome column on the history screen, in plain words. */
export function outcomeWords(order: Order): string {
  if (order.status === 'delivered') {
    return order.deliveredAt
      ? `Delivered ${formatUkDate(order.deliveredAt)}`
      : 'Delivered';
  }
  if (order.status === 'failed') return 'Not delivered';
  return 'Still on its way';
}

/** Next free reference in the FDL-2026-nnnnnn series, so nothing ever collides. */
export function nextReference(existing: string[]): string {
  const highest = existing.reduce((top, reference) => {
    const digits = Number(reference.slice(-6));
    return Number.isNaN(digits) ? top : Math.max(top, digits);
  }, 4820);
  return `FDL-2026-${String(highest + 1).padStart(6, '0')}`;
}
