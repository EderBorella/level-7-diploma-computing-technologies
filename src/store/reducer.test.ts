import { describe, it, expect } from 'vitest';
import { reducer } from './reducer';
import type { Action } from './reducer';
import { buildSeed } from '../data/seed';
import type { DeliveryException, Order, ProofOfDelivery } from '../types/domain';

const base = () => buildSeed();

const newOrder: Order = {
  id: 'ord-new',
  reference: 'FDL-2026-009001',
  customerId: 'cus-01',
  collection: { line1: '1 Kings Road', town: 'Reading', postcode: 'RG1 4QT' },
  delivery: { line1: '2 Queens Walk', town: 'Slough', postcode: 'SL1 2HN' },
  parcels: [{ id: 'pcl-new-1', reference: 'FDL-2026-009001-1', weightKg: 3.2, description: 'Colour proofs, boxed' }],
  status: 'booked',
  bookedAt: '2026-08-28T09:00:00.000Z',
  dueAt: '2026-08-31',
};

const pod: ProofOfDelivery = {
  recipientKind: 'reception',
  recipientNote: 'Signed for at the reception desk.',
  photoPlaceholder: false,
  capturedAt: '2026-08-28T15:40:00.000Z',
};

describe('reducer purity', () => {
  it('never mutates the state it is handed', () => {
    const state = base();
    const snapshot = JSON.stringify(state);
    const actions: Action[] = [
      { type: 'login', userId: state.users[0].id },
      { type: 'create-order', order: newOrder },
      { type: 'assign-driver', orderId: state.orders[0].id, driverId: state.drivers[0].id },
      { type: 'record-pod', orderId: state.orders[1].id, pod },
      { type: 'resolve-exception', exceptionId: state.exceptions[0].id },
      { type: 'set-motion', motion: 'in-motion' },
    ];
    for (const action of actions) reducer(state, action);
    expect(JSON.stringify(state)).toBe(snapshot);
  });
});

describe('orders', () => {
  it('adds exactly one order when creating one', () => {
    const state = base();
    const next = reducer(state, { type: 'create-order', order: newOrder });
    expect(next.orders).toHaveLength(state.orders.length + 1);
    expect(next.orders.filter((o) => o.id === 'ord-new')).toHaveLength(1);
  });

  it('assigns a driver and leaves every other order untouched', () => {
    const state = base();
    const target = state.orders.find((o) => o.status === 'booked')!;
    const next = reducer(state, {
      type: 'assign-driver',
      orderId: target.id,
      driverId: 'drv-07',
    });
    expect(next.orders.find((o) => o.id === target.id)!.driverId).toBe('drv-07');
    const others = (s: typeof state) => s.orders.filter((o) => o.id !== target.id);
    expect(others(next)).toEqual(others(state));
  });

  it('records proof of delivery, sets the status and stamps the time', () => {
    const state = base();
    const target = state.orders.find((o) => o.status === 'in-transit')!;
    const next = reducer(state, { type: 'record-pod', orderId: target.id, pod });
    const updated = next.orders.find((o) => o.id === target.id)!;
    expect(updated.status).toBe('delivered');
    expect(updated.pod).toEqual(pod);
    expect(updated.deliveredAt).toBe(pod.capturedAt);
  });

  it('completes the route stop when proof is recorded', () => {
    const state = base();
    const route = state.routes.find((r) =>
      r.stops.some((s) => {
        const order = state.orders.find((o) => o.id === s.orderId)!;
        return !s.completed && order.status === 'in-transit';
      }),
    )!;
    const stop = route.stops.find((s) => !s.completed)!;

    const next = reducer(state, { type: 'record-pod', orderId: stop.orderId, pod });

    const updatedStop = next.routes
      .find((r) => r.id === route.id)!
      .stops.find((s) => s.orderId === stop.orderId)!;
    expect(updatedStop.completed).toBe(true);
    expect(next.orders.find((o) => o.id === stop.orderId)!.status).toBe('delivered');
    // No other run is disturbed.
    expect(next.routes.filter((r) => r.id !== route.id)).toEqual(
      state.routes.filter((r) => r.id !== route.id),
    );
  });

  it('holds the seed invariant that a stop is complete exactly when its order is settled', () => {
    const state = base();
    const stop = state.routes.flatMap((r) => r.stops).find((s) => !s.completed)!;
    const next = reducer(state, { type: 'record-pod', orderId: stop.orderId, pod });

    for (const route of next.routes) {
      for (const s of route.stops) {
        const order = next.orders.find((o) => o.id === s.orderId)!;
        const settled = order.status === 'delivered' || order.status === 'failed';
        expect(s.completed).toBe(settled);
      }
    }
  });

  it('records proof for an order that is on no route without touching the routes', () => {
    const state = base();
    const unplanned = state.orders.find((o) => !o.routeId)!;
    const next = reducer(state, { type: 'record-pod', orderId: unplanned.id, pod });
    expect(next.orders.find((o) => o.id === unplanned.id)!.status).toBe('delivered');
    expect(next.routes).toEqual(state.routes);
  });

  it('patches only the fields it is given', () => {
    const state = base();
    const target = state.orders[3];
    const next = reducer(state, {
      type: 'update-order',
      orderId: target.id,
      patch: { dueAt: '2026-09-01' },
    });
    const updated = next.orders.find((o) => o.id === target.id)!;
    expect(updated.dueAt).toBe('2026-09-01');
    expect(updated.reference).toBe(target.reference);
    expect(updated.parcels).toEqual(target.parcels);
  });

  it('sets an order status without disturbing the rest', () => {
    const state = base();
    const target = state.orders.find((o) => o.status === 'collected')!;
    const next = reducer(state, {
      type: 'set-order-status',
      orderId: target.id,
      status: 'in-transit',
    });
    expect(next.orders.find((o) => o.id === target.id)!.status).toBe('in-transit');
    expect(next.orders).toHaveLength(state.orders.length);
  });
});

describe('exceptions', () => {
  it('resolves only the exception named', () => {
    const state = base();
    const target = state.exceptions.find((e) => !e.resolved)!;
    const next = reducer(state, { type: 'resolve-exception', exceptionId: target.id });
    expect(next.exceptions.find((e) => e.id === target.id)!.resolved).toBe(true);
    const others = (s: typeof state) => s.exceptions.filter((e) => e.id !== target.id);
    expect(others(next)).toEqual(others(state));
  });

  it('adds a raised exception to the front of the list', () => {
    const state = base();
    const raised: DeliveryException = {
      id: 'exc-new',
      orderId: state.orders[0].id,
      reason: 'access-blocked',
      raisedBy: 'driver',
      raisedAt: '2026-08-28T11:05:00.000Z',
      note: 'Barrier down at the service yard.',
      resolved: false,
    };
    const next = reducer(state, { type: 'raise-exception', exception: raised });
    expect(next.exceptions).toHaveLength(state.exceptions.length + 1);
    expect(next.exceptions[0]).toEqual(raised);
  });
});

describe('routes and the driver run', () => {
  it('completes a single stop on a single route', () => {
    const state = base();
    const route = state.routes.find((r) => r.stops.some((s) => !s.completed))!;
    const stop = route.stops.find((s) => !s.completed)!;
    const next = reducer(state, {
      type: 'complete-stop',
      routeId: route.id,
      orderId: stop.orderId,
    });
    const updated = next.routes.find((r) => r.id === route.id)!;
    expect(updated.stops.find((s) => s.orderId === stop.orderId)!.completed).toBe(true);
    expect(next.routes.filter((r) => r.id !== route.id)).toEqual(
      state.routes.filter((r) => r.id !== route.id),
    );
  });

  it('starts a run and puts the vehicle in motion', () => {
    const state = base();
    const route = state.routes[4];
    const next = reducer(state, {
      type: 'start-run',
      routeId: route.id,
      startedAt: '2026-08-28T07:15:00.000Z',
    });
    expect(next.routes.find((r) => r.id === route.id)!.startedAt).toBe('2026-08-28T07:15:00.000Z');
    expect(next.motion).toBe('in-motion');
  });

  it('toggles motion on its own', () => {
    expect(reducer(base(), { type: 'set-motion', motion: 'in-motion' }).motion).toBe('in-motion');
  });
});

describe('session and users', () => {
  it('logs in, switches role and logs out again', () => {
    const state = base();
    const admin = state.users.find((u) => u.role === 'admin' && u.isDemoLogin)!;
    const driver = state.users.find((u) => u.role === 'driver' && u.isDemoLogin)!;

    const loggedIn = reducer(state, { type: 'login', userId: admin.id });
    expect(loggedIn.session).toEqual({ userId: admin.id });

    const switched = reducer(loggedIn, { type: 'switch-role', userId: driver.id });
    expect(switched.session).toEqual({ userId: driver.id });

    const loggedOut = reducer(switched, { type: 'logout' });
    expect(loggedOut.session).toBeNull();
    expect(loggedOut.motion).toBe('stationary');
  });

  it('deactivates one user only', () => {
    const state = base();
    const target = state.users.find((u) => u.active && !u.isDemoLogin)!;
    const next = reducer(state, { type: 'set-user-active', userId: target.id, active: false });
    expect(next.users.find((u) => u.id === target.id)!.active).toBe(false);
    expect(next.users.filter((u) => u.id !== target.id)).toEqual(
      state.users.filter((u) => u.id !== target.id),
    );
  });
});

describe('reset', () => {
  it('restores the seed counts after the state has been changed', () => {
    const seeded = base();
    const changed = reducer(
      reducer(seeded, { type: 'create-order', order: newOrder }),
      { type: 'login', userId: seeded.users[0].id },
    );
    expect(changed.orders).toHaveLength(61);

    const next = reducer(changed, { type: 'reset' });
    expect(next.orders).toHaveLength(seeded.orders.length);
    expect(next.exceptions).toHaveLength(seeded.exceptions.length);
    expect(next.session).toBeNull();
    expect(JSON.stringify(next)).toBe(JSON.stringify(seeded));
  });
});

describe('route stop order', () => {
  it('rewrites the sequence of one route and leaves every other route alone', () => {
    const state = base();
    const route = state.routes.find((r) => r.stops.length >= 3)!;
    const original = route.stops.map((stop) => stop.orderId);
    const others = state.routes.filter((r) => r.id !== route.id);

    // Send the last stop to the front, and keep the rest in their old order.
    const reordered = [original[original.length - 1], ...original.slice(0, -1)];

    const next = reducer(state, {
      type: 'reorder-stops',
      routeId: route.id,
      orderIds: reordered,
    });

    const saved = next.routes.find((r) => r.id === route.id)!;
    expect(saved.stops.map((stop) => stop.orderId)).toEqual(reordered);
    expect(saved.stops.map((stop) => stop.sequence)).toEqual(
      reordered.map((_, index) => index + 1),
    );

    // No other run is disturbed, by value or by reference.
    expect(next.routes.filter((r) => r.id !== route.id)).toEqual(others);
    for (const other of others) {
      expect(next.routes.find((r) => r.id === other.id)).toBe(other);
    }
  });

  it('carries each stop’s own details along with it', () => {
    const state = base();
    const route = state.routes.find((r) => r.stops.length >= 3)!;
    const original = route.stops.map((stop) => stop.orderId);
    const reordered = [original[2], original[0], original[1], ...original.slice(3)];

    const next = reducer(state, {
      type: 'reorder-stops',
      routeId: route.id,
      orderIds: reordered,
    });
    const saved = next.routes.find((r) => r.id === route.id)!;

    for (const stop of route.stops) {
      const moved = saved.stops.find((candidate) => candidate.orderId === stop.orderId)!;
      expect(moved.eta).toBe(stop.eta);
      expect(moved.completed).toBe(stop.completed);
    }
    expect(saved.stops).toHaveLength(route.stops.length);
  });

  it('keeps a stop the new order forgot to mention, at the end', () => {
    const state = base();
    const route = state.routes.find((r) => r.stops.length >= 3)!;
    const original = route.stops.map((stop) => stop.orderId);

    const next = reducer(state, {
      type: 'reorder-stops',
      routeId: route.id,
      // The first stop is missing, and an id from nowhere is thrown in.
      orderIds: [...original.slice(1), 'ord-does-not-exist'],
    });
    const saved = next.routes.find((r) => r.id === route.id)!;

    expect(saved.stops.map((stop) => stop.orderId)).toEqual([...original.slice(1), original[0]]);
    expect(saved.stops.map((stop) => stop.sequence)).toEqual(
      original.map((_, index) => index + 1),
    );
  });

  it('does not mutate the state it is handed', () => {
    const state = base();
    const route = state.routes.find((r) => r.stops.length >= 3)!;
    const snapshot = JSON.stringify(state);

    reducer(state, {
      type: 'reorder-stops',
      routeId: route.id,
      orderIds: route.stops.map((stop) => stop.orderId).reverse(),
    });

    expect(JSON.stringify(state)).toBe(snapshot);
  });

  it('leaves the routes alone when the id matches nothing', () => {
    const state = base();
    const next = reducer(state, {
      type: 'reorder-stops',
      routeId: 'rte-does-not-exist',
      orderIds: ['ord-01'],
    });
    expect(next.routes).toEqual(state.routes);
  });
});
