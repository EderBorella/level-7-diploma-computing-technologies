import { describe, it, expect } from 'vitest';
import { buildSeed, REFERENCE_DATE, WEEK_DATES } from './seed';
import type { OrderStatus } from '../types/domain';

const state = buildSeed();

const ids = <T extends { id: string }>(items: T[]) => new Set(items.map((item) => item.id));

const orderIds = ids(state.orders);
const driverIds = ids(state.drivers);
const customerIds = ids(state.customers);
const supplierIds = ids(state.suppliers);
const vehicleIds = ids(state.vehicles);
const routeIds = ids(state.routes);

describe('seed determinism', () => {
  it('produces an identical dataset on every build', () => {
    expect(JSON.stringify(buildSeed())).toEqual(JSON.stringify(buildSeed()));
  });

  it('carries no source of live time', () => {
    const iso = /^\d{4}-\d{2}-\d{2}(T\d{2}:\d{2}:\d{2}\.\d{3}Z)?$/;
    for (const order of state.orders) {
      expect(order.bookedAt).toMatch(iso);
      expect(order.dueAt).toMatch(iso);
    }
    for (const route of state.routes) {
      expect(route.date).toBe(REFERENCE_DATE);
    }
  });
});

describe('seed volumes', () => {
  it('holds the agreed record counts', () => {
    expect(state.orders).toHaveLength(60);
    expect(state.drivers).toHaveLength(12);
    expect(state.suppliers).toHaveLength(8);
    expect(state.customers).toHaveLength(15);
    expect(state.vehicles).toHaveLength(6);
    expect(state.routes).toHaveLength(12);
    expect(state.exceptions).toHaveLength(20);
    expect(state.users).toHaveLength(15);
  });

  it('matches the requested status mix', () => {
    const count = (status: OrderStatus) =>
      state.orders.filter((order) => order.status === status).length;
    expect(count('delivered')).toBe(18);
    expect(count('in-transit')).toBe(15);
    expect(count('booked')).toBe(12);
    expect(count('collected')).toBe(9);
    expect(count('failed')).toBe(6);
  });

  it('spreads bookings across the working week ending on the reference date', () => {
    const days = new Set(state.orders.map((order) => order.bookedAt.slice(0, 10)));
    expect([...days].sort()).toEqual(WEEK_DATES);
  });

  it('leaves at least eight exceptions unresolved', () => {
    expect(state.exceptions.filter((e) => !e.resolved).length).toBeGreaterThanOrEqual(8);
  });

  it('gives every route between four and nine stops, one route per driver', () => {
    expect(state.routes).toHaveLength(state.drivers.length);
    expect(new Set(state.routes.map((r) => r.driverId)).size).toBe(state.drivers.length);
    for (const route of state.routes) {
      expect(route.stops.length).toBeGreaterThanOrEqual(4);
      expect(route.stops.length).toBeLessThanOrEqual(9);
    }
  });

  it('leaves two runs waiting to be started, with no completed stops on them', () => {
    const waiting = state.routes.filter((route) => !route.startedAt);
    expect(waiting).toHaveLength(2);
    for (const route of waiting) {
      expect(route.stops.every((stop) => !stop.completed)).toBe(true);
    }
  });

  it('offers exactly one demo login per role', () => {
    const demo = state.users.filter((user) => user.isDemoLogin);
    expect(demo).toHaveLength(5);
    expect(demo.map((user) => user.role).sort()).toEqual([
      'admin', 'customer', 'driver', 'management', 'supplier',
    ]);
    for (const user of demo) expect(user.active).toBe(true);
  });

  it('splits the fifteen users as three admin and two management', () => {
    const byRole = (role: string) => state.users.filter((user) => user.role === role).length;
    expect(byRole('admin')).toBe(3);
    expect(byRole('management')).toBe(2);
    expect(byRole('supplier') + byRole('customer') + byRole('driver')).toBe(10);
  });
});

describe('referential integrity', () => {
  it('points every order at records that exist', () => {
    for (const order of state.orders) {
      expect(customerIds.has(order.customerId)).toBe(true);
      if (order.supplierId) expect(supplierIds.has(order.supplierId)).toBe(true);
      if (order.driverId) expect(driverIds.has(order.driverId)).toBe(true);
      if (order.routeId) expect(routeIds.has(order.routeId)).toBe(true);
    }
  });

  it('gives every order a unique id and reference in the agreed form', () => {
    expect(orderIds.size).toBe(state.orders.length);
    expect(new Set(state.orders.map((o) => o.reference)).size).toBe(state.orders.length);
    for (const order of state.orders) {
      expect(order.reference).toMatch(/^FDL-2026-\d{6}$/);
    }
  });

  it('ties every route stop to a real order that agrees on the route and driver', () => {
    const seen = new Set<string>();
    for (const route of state.routes) {
      expect(driverIds.has(route.driverId)).toBe(true);
      expect(route.reference).toMatch(/^RUN-2026-08-28-\d{2}$/);
      route.stops.forEach((stop, index) => {
        expect(orderIds.has(stop.orderId)).toBe(true);
        // No order may appear on two runs.
        expect(seen.has(stop.orderId)).toBe(false);
        seen.add(stop.orderId);

        const order = state.orders.find((o) => o.id === stop.orderId)!;
        expect(order.routeId).toBe(route.id);
        if (order.driverId) expect(order.driverId).toBe(route.driverId);

        expect(stop.sequence).toBe(index + 1);
        expect(stop.eta).toMatch(/^([01]\d|2[0-3]):[0-5]\d$/);
      });
    }
  });

  it('lists an order on its route whenever it carries a route id', () => {
    for (const order of state.orders) {
      if (!order.routeId) continue;
      const route = state.routes.find((r) => r.id === order.routeId)!;
      expect(route.stops.some((stop) => stop.orderId === order.id)).toBe(true);
    }
  });

  it('gives every delivered order both a delivery stamp and proof', () => {
    for (const order of state.orders.filter((o) => o.status === 'delivered')) {
      expect(order.deliveredAt).toBeTruthy();
      expect(order.pod).toBeTruthy();
      expect(order.pod!.capturedAt).toBe(order.deliveredAt);
    }
  });

  it('never puts a driver, a delivery stamp or proof on a booked order', () => {
    for (const order of state.orders.filter((o) => o.status === 'booked')) {
      expect(order.driverId).toBeUndefined();
      expect(order.deliveredAt).toBeUndefined();
      expect(order.pod).toBeUndefined();
    }
  });

  it('gives every order that is past booking a driver', () => {
    for (const order of state.orders.filter((o) => o.status !== 'booked')) {
      expect(order.driverId).toBeTruthy();
    }
  });

  it('leaves proof off anything not delivered', () => {
    for (const order of state.orders.filter((o) => o.status !== 'delivered')) {
      expect(order.pod).toBeUndefined();
      expect(order.deliveredAt).toBeUndefined();
    }
  });

  it('marks a stop complete exactly when its order is settled', () => {
    for (const route of state.routes) {
      for (const stop of route.stops) {
        const order = state.orders.find((o) => o.id === stop.orderId)!;
        const settled = order.status === 'delivered' || order.status === 'failed';
        expect(stop.completed).toBe(settled);
      }
    }
  });

  it('never raises an exception before the order it belongs to was booked', () => {
    const endOfReferenceDay = `${REFERENCE_DATE}T23:59:59.999Z`;
    for (const exception of state.exceptions) {
      const order = state.orders.find((o) => o.id === exception.orderId)!;
      // ISO instants of equal shape sort correctly as plain strings.
      expect(exception.raisedAt >= order.bookedAt).toBe(true);
      expect(exception.raisedAt <= endOfReferenceDay).toBe(true);
    }
  });

  it('raises a failed delivery on the day of the run, never earlier', () => {
    for (const exception of state.exceptions) {
      const order = state.orders.find((o) => o.id === exception.orderId)!;
      if (order.status !== 'failed') continue;
      expect(exception.raisedAt.slice(0, 10)).toBe(REFERENCE_DATE);
    }
  });

  it('gives every record its own address object rather than a shared one', () => {
    const seen = new Set<object>();
    const claim = (a: object) => {
      expect(seen.has(a)).toBe(false);
      seen.add(a);
    };
    for (const order of state.orders) {
      claim(order.collection);
      claim(order.delivery);
    }
    for (const customer of state.customers) claim(customer.address);
    for (const supplier of state.suppliers) claim(supplier.address);
  });

  it('shares no address object between two separate builds', () => {
    const other = buildSeed();
    const mine = new Set<object>(state.orders.flatMap((o) => [o.collection, o.delivery]));
    for (const order of other.orders) {
      expect(mine.has(order.collection)).toBe(false);
      expect(mine.has(order.delivery)).toBe(false);
    }
  });

  it('survives a JSON round trip unchanged, structurally as well as by value', () => {
    // The provider stores state in localStorage, so a reloaded session must be
    // indistinguishable from a fresh one. Shared references would not survive.
    const roundTripped = JSON.parse(JSON.stringify(state));
    expect(roundTripped).toEqual(state);
  });

  it('points every exception at a real order', () => {
    for (const exception of state.exceptions) {
      expect(orderIds.has(exception.orderId)).toBe(true);
    }
    expect(new Set(state.exceptions.map((e) => e.id)).size).toBe(state.exceptions.length);
  });

  it('raises an exception against every failed order', () => {
    for (const order of state.orders.filter((o) => o.status === 'failed')) {
      expect(state.exceptions.some((e) => e.orderId === order.id)).toBe(true);
    }
  });

  it('links every driver to a real vehicle and every scoped user to a real record', () => {
    for (const driver of state.drivers) expect(vehicleIds.has(driver.vehicleId)).toBe(true);
    for (const user of state.users) {
      if (user.role === 'driver') expect(driverIds.has(user.linkedId!)).toBe(true);
      if (user.role === 'customer') expect(customerIds.has(user.linkedId!)).toBe(true);
      if (user.role === 'supplier') expect(supplierIds.has(user.linkedId!)).toBe(true);
      if (user.role === 'admin' || user.role === 'management') {
        expect(user.linkedId).toBeUndefined();
      }
    }
  });
});

describe('UK conventions', () => {
  it('writes every postcode in a valid UK format', () => {
    const uk = /^[A-Z]{1,2}\d[A-Z\d]? \d[ABD-HJLNP-UW-Z]{2}$/;
    const addresses = [
      ...state.orders.flatMap((o) => [o.collection, o.delivery]),
      ...state.customers.map((c) => c.address),
      ...state.suppliers.map((s) => s.address),
    ];
    expect(addresses.length).toBeGreaterThan(0);
    for (const a of addresses) {
      expect(a.postcode).toMatch(uk);
      expect(a.town.length).toBeGreaterThan(0);
    }
  });

  it('uses UK vehicle registrations and demonstration telephone numbers', () => {
    for (const vehicle of state.vehicles) {
      expect(vehicle.registration).toMatch(/^[A-Z]{2}\d{2} [A-Z]{3}$/);
    }
    for (const driver of state.drivers) {
      expect(driver.phone).toMatch(/^07700 900\d{3}$/);
    }
  });

  it('keeps drivers inside the nine hour daily driving limit', () => {
    for (const driver of state.drivers) {
      expect(driver.hoursToday).toBeGreaterThanOrEqual(0);
      expect(driver.hoursToday).toBeLessThanOrEqual(9);
    }
  });
});

describe('the demo accounts have something to show', () => {
  /** The account behind the demo customer sign-in, Kwame Tulloch. */
  const DEMO_CUSTOMER = 'cus-01';

  const mine = () => state.orders.filter((o) => o.customerId === DEMO_CUSTOMER);

  it('gives the demo customer a completed delivery, with its proof', () => {
    const delivered = mine().filter((o) => o.status === 'delivered');
    expect(delivered.length).toBeGreaterThan(0);

    // The proof is the point: UR-13 is demonstrated by opening a completed
    // delivery and finding the recipient and the time it was signed for.
    for (const order of delivered) {
      expect(order.pod).toBeDefined();
      expect(order.deliveredAt).toBeDefined();
      expect(order.driverId).toBeDefined();
    }
  });

  it('gives the demo customer a failed delivery to contrast it against', () => {
    expect(mine().some((o) => o.status === 'failed')).toBe(true);
  });

  it('still scopes the demo customer to a genuine subset of the board', () => {
    // The filter has to be doing real work, or SR-18 proves nothing.
    expect(mine().length).toBeGreaterThan(0);
    expect(mine().length).toBeLessThan(state.orders.length);
  });

  it('leaves the status mix untouched when it moves that work across', () => {
    const mix: Record<string, number> = {};
    for (const order of state.orders) mix[order.status] = (mix[order.status] ?? 0) + 1;
    expect(mix).toEqual({
      delivered: 18,
      'in-transit': 15,
      booked: 12,
      collected: 9,
      failed: 6,
    });
  });
});
