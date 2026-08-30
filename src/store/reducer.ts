import type {
  DeliveryException,
  DeliveryRoute,
  Order,
  OrderStatus,
  ProofOfDelivery,
  StoreState,
} from '../types/domain';
import { buildSeed } from '../data/seed';

export type Action =
  | { type: 'login'; userId: string }
  | { type: 'logout' }
  | { type: 'switch-role'; userId: string }
  | { type: 'create-order'; order: Order }
  | { type: 'update-order'; orderId: string; patch: Partial<Order> }
  | { type: 'assign-driver'; orderId: string; driverId: string }
  | { type: 'set-order-status'; orderId: string; status: OrderStatus }
  | { type: 'record-pod'; orderId: string; pod: ProofOfDelivery }
  | { type: 'raise-exception'; exception: DeliveryException }
  | { type: 'resolve-exception'; exceptionId: string }
  | { type: 'complete-stop'; routeId: string; orderId: string }
  | { type: 'reorder-stops'; routeId: string; orderIds: string[] }
  | { type: 'start-run'; routeId: string; startedAt: string }
  | { type: 'set-motion'; motion: 'stationary' | 'in-motion' }
  | { type: 'set-user-active'; userId: string; active: boolean }
  | { type: 'reset' };

/** Replaces one order in place, leaving every other order untouched. */
function patchOrder(
  state: StoreState,
  orderId: string,
  change: (order: Order) => Order,
): StoreState {
  return {
    ...state,
    orders: state.orders.map((order) => (order.id === orderId ? change(order) : order)),
  };
}

/** Marks one stop on one route as done, leaving every other route as it was. */
function completeStop(
  routes: DeliveryRoute[],
  routeId: string,
  orderId: string,
): DeliveryRoute[] {
  return routes.map((route) =>
    route.id === routeId
      ? {
          ...route,
          stops: route.stops.map((stop) =>
            stop.orderId === orderId ? { ...stop, completed: true } : stop,
          ),
        }
      : route,
  );
}

/**
 * Puts one route's stops into the order given, and renumbers them from one so
 * the stored sequence matches what the planner put on screen (UR-09 / SR-09).
 *
 * The ordering is treated as a preference rather than as gospel: an id that is
 * not on this route is ignored, and a stop the ordering forgot to mention
 * keeps its place at the end in its old sequence. Every other route is handed
 * back untouched, and nothing is written in place.
 */
function reorderStops(
  routes: DeliveryRoute[],
  routeId: string,
  orderIds: string[],
): DeliveryRoute[] {
  return routes.map((route) => {
    if (route.id !== routeId) return route;

    const position = new Map(orderIds.map((orderId, index) => [orderId, index]));
    const named = route.stops
      .filter((stop) => position.has(stop.orderId))
      .sort((a, b) => position.get(a.orderId)! - position.get(b.orderId)!);
    const unnamed = route.stops
      .filter((stop) => !position.has(stop.orderId))
      .sort((a, b) => a.sequence - b.sequence);

    return {
      ...route,
      stops: [...named, ...unnamed].map((stop, index) => ({ ...stop, sequence: index + 1 })),
    };
  });
}

/**
 * Pure state transitions for the prototype. Nothing here mutates its input, so
 * React sees a new object only where something actually changed.
 */
export function reducer(state: StoreState, action: Action): StoreState {
  switch (action.type) {
    case 'login':
    case 'switch-role':
      return { ...state, session: { userId: action.userId } };

    case 'logout':
      return { ...state, session: null, motion: 'stationary' };

    case 'create-order':
      return { ...state, orders: [action.order, ...state.orders] };

    case 'update-order':
      return patchOrder(state, action.orderId, (order) => ({ ...order, ...action.patch }));

    case 'assign-driver':
      return patchOrder(state, action.orderId, (order) => ({
        ...order,
        driverId: action.driverId,
        // Assigning a driver takes an order out of the unplanned queue.
        status: order.status === 'booked' ? 'collected' : order.status,
      }));

    case 'set-order-status':
      return patchOrder(state, action.orderId, (order) => ({ ...order, status: action.status }));

    case 'record-pod': {
      const delivered = patchOrder(state, action.orderId, (order) => ({
        ...order,
        status: 'delivered',
        pod: action.pod,
        deliveredAt: action.pod.capturedAt,
      }));
      // Capturing proof settles the stop as well, so a screen never has to
      // remember to dispatch complete-stop alongside this.
      const routeId = state.orders.find((order) => order.id === action.orderId)?.routeId;
      if (!routeId) return delivered;
      return { ...delivered, routes: completeStop(delivered.routes, routeId, action.orderId) };
    }

    case 'raise-exception':
      return { ...state, exceptions: [action.exception, ...state.exceptions] };

    case 'resolve-exception':
      return {
        ...state,
        exceptions: state.exceptions.map((exception) =>
          exception.id === action.exceptionId ? { ...exception, resolved: true } : exception,
        ),
      };

    case 'complete-stop':
      return { ...state, routes: completeStop(state.routes, action.routeId, action.orderId) };

    case 'reorder-stops':
      return { ...state, routes: reorderStops(state.routes, action.routeId, action.orderIds) };

    case 'start-run':
      return {
        ...state,
        routes: state.routes.map((route) =>
          route.id === action.routeId ? { ...route, startedAt: action.startedAt } : route,
        ),
        motion: 'in-motion',
      };

    case 'set-motion':
      return { ...state, motion: action.motion };

    case 'set-user-active':
      return {
        ...state,
        users: state.users.map((user) =>
          user.id === action.userId ? { ...user, active: action.active } : user,
        ),
      };

    case 'reset':
      return buildSeed();

    default:
      return state;
  }
}
