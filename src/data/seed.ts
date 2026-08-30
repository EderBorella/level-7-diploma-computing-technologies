import type {
  Address,
  Customer,
  DeliveryException,
  DeliveryRoute,
  Driver,
  ExceptionReason,
  Order,
  OrderStatus,
  Parcel,
  ProofOfDelivery,
  RecipientKind,
  Role,
  RouteStop,
  StoreState,
  Supplier,
  User,
  Vehicle,
} from '../types/domain';
import { STREETS, TOWNS } from './reference';

/**
 * Deterministic demo data for the Fast Delivery and Logistics prototype.
 *
 * Everything below is generated from a fixed seed and a fixed reference date so
 * that screenshots, Storybook stories and Playwright runs see the same dataset
 * every single time. Nothing here may call Math.random() or read the clock.
 */

/** Friday 28 August 2026 - "today" for the whole prototype. */
export const REFERENCE_DATE = '2026-08-28';

/** The working week ending on the reference date, Monday to Friday. */
export const WEEK_DATES = [
  '2026-08-24',
  '2026-08-25',
  '2026-08-26',
  '2026-08-27',
  '2026-08-28',
];

const SEED = 0x5fd12026;

/** mulberry32 - small, fast and repeatable across engines. */
function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

type Rng = () => number;

function int(rng: Rng, min: number, max: number): number {
  return min + Math.floor(rng() * (max - min + 1));
}

function pick<T>(rng: Rng, items: readonly T[]): T {
  return items[int(rng, 0, items.length - 1)];
}

/** Fisher-Yates on a copy, driven by the seeded generator. */
function shuffle<T>(rng: Rng, items: readonly T[]): T[] {
  const out = items.slice();
  for (let i = out.length - 1; i > 0; i -= 1) {
    const j = int(rng, 0, i);
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

function pad(value: number, width: number): string {
  return String(value).padStart(width, '0');
}

/** "2026-08-28" plus "14:20" gives "2026-08-28T14:20:00.000Z". Never reads the clock. */
function isoAt(date: string, time: string): string {
  return `${date}T${time}:00.000Z`;
}

function hhmm(minutesFromMidnight: number): string {
  const h = Math.floor(minutesFromMidnight / 60) % 24;
  const m = minutesFromMidnight % 60;
  return `${pad(h, 2)}:${pad(m, 2)}`;
}

const MINUTES_PER_DAY = 24 * 60;

/** Minutes since Monday 00:00 of the working week, for ordering events within it. */
function weekMinutes(iso: string): number {
  const day = WEEK_DATES.indexOf(iso.slice(0, 10));
  return day * MINUTES_PER_DAY + Number(iso.slice(11, 13)) * 60 + Number(iso.slice(14, 16));
}

/** The inverse of weekMinutes, back to a full ISO instant. */
function fromWeekMinutes(total: number): string {
  return isoAt(WEEK_DATES[Math.floor(total / MINUTES_PER_DAY)], hhmm(total % MINUTES_PER_DAY));
}

/** Addresses are copied on assignment so no two records ever share one object. */
function cloneAddress(source: Address): Address {
  return { ...source };
}

/**
 * Inward codes never use C, I, K, M, O or V, so the generated postcodes are
 * valid in format as well as in shape, e.g. "RG1 4QT" or "SL6 2HN".
 */
const INWARD_LETTERS = 'ABDEFGHJLNPQRSTUWXYZ';

function postcode(rng: Rng, area: string): string {
  const digit = int(rng, 0, 9);
  const a = INWARD_LETTERS[int(rng, 0, INWARD_LETTERS.length - 1)];
  const b = INWARD_LETTERS[int(rng, 0, INWARD_LETTERS.length - 1)];
  return `${area} ${digit}${a}${b}`;
}

const SECONDARY_LINES = [
  'Unit 4, Brunel Trade Centre',
  'Ground floor, Meridian House',
  'Rear yard access',
  'Bay 7, Kennet Industrial Estate',
];

function address(rng: Rng, withLine2: boolean): Address {
  const t = pick(rng, TOWNS);
  const built: Address = {
    line1: `${int(rng, 1, 220)} ${pick(rng, STREETS)}`,
    town: t.town,
    postcode: postcode(rng, t.postcodeArea),
  };
  if (withLine2) built.line2 = pick(rng, SECONDARY_LINES);
  return built;
}

/** The operator's own depot, used when an order is collected in house. */
const DEPOT: Address = {
  line1: 'Unit 12, Brunel Trade Centre',
  line2: 'Fast Delivery and Logistics',
  town: 'Reading',
  postcode: 'RG2 0TG',
};

const FIRST_NAMES = [
  'Aisha', 'Callum', 'Priya', 'Gareth', 'Nia', 'Tomasz', 'Bethan', 'Marcus',
  'Ffion', 'Dermot', 'Saoirse', 'Errol', 'Harriet', 'Kwame', 'Lorna',
  'Rhys', 'Yasmin', 'Douglas', 'Imogen', 'Nadeem',
];

const LAST_NAMES = [
  'Whitcombe', 'Okafor', 'Hargreaves', 'Nowak', 'Fairbairn', 'Patel',
  'MacLeod', 'Brennan', 'Ashworth', 'Sandhu', 'Pemberton', 'Duffy',
  'Rowntree', 'Adeyemi', 'Kirkbride', 'Tulloch', 'Vasilescu', 'Bowen',
];

const CUSTOMER_NAMES = [
  'Thameside Interiors Ltd', 'Kennet Valley Pharmacy', 'Bracknell Dental Centre',
  'Windsor Fine Foods', 'Loddon Print Works', 'Chiltern Garden Machinery',
  'Newbury Cycle Workshop', 'Maidenhead Music Rooms', 'Ascot Party Hire',
  'Reading Reclamation Yard', 'Camberley Coffee Roasters', 'Sonning Stationers',
  'Wokingham Veterinary Practice', 'Slough Signage Company', 'Purley Tile Centre',
];

const SUPPLIER_NAMES = [
  'Berkshire Packaging Supplies', 'Cotswold Beverage Company',
  'Anglia Paper Mills', 'Southern Fixings Wholesale',
  'Pennine Textiles Group', 'Solent Electrical Factors',
  'Midland Ceramics Trading', 'Wessex Cold Store',
];

const PARCEL_DESCRIPTIONS = [
  'Boxed office chair, flat packed',
  'Carton of A4 copier paper',
  'Colour toner cartridges, boxed',
  'Chilled dairy crate, insulated',
  'Ceramic floor tiles, part pallet',
  'Veterinary consumables, sealed tote',
  'Shop signage panel, protected corners',
  'Assorted fixings, plastic tub',
  'Roasted coffee sacks, sealed',
  'Replacement machinery part, crated',
  'Dispensary stock, tamper sealed',
  'Rolled fabric bolt, wrapped',
];

const EXCEPTION_NOTES: Record<ExceptionReason, string> = {
  'access-blocked': 'Barrier down at the service yard, no way to reach the bay.',
  'recipient-absent': 'No answer at the door and the neighbour declined to sign.',
  'parcel-damaged': 'Corner crushed in transit, the colour print on the box is torn.',
  'address-wrong': 'House number does not exist on this road.',
  refused: 'Recipient refused the delivery, wrong item ordered.',
  'vehicle-issue': 'Road closed for resurfacing, the run had to be reorganised.',
};

const RECIPIENT_KINDS: RecipientKind[] = ['resident', 'neighbour', 'reception', 'safe-place'];

const RECIPIENT_NOTES: Record<RecipientKind, string> = {
  resident: 'Handed over at the door.',
  neighbour: 'Left next door, card posted through.',
  reception: 'Signed for at the reception desk.',
  'safe-place': 'Left in the porch as agreed.',
};

/** Ofcom reserves 07700 900xxx for drama and demonstration use. */
function mobile(rng: Rng): string {
  return `07700 900${pad(int(rng, 0, 999), 3)}`;
}

function landline(rng: Rng): string {
  return `0118 496 ${pad(int(rng, 0, 9999), 4)}`;
}

/**
 * Stop counts for the twelve runs. They sum to 57, which is every order except
 * the three still waiting to be planned, and they span the required 4 to 9.
 */
const STOP_COUNTS = [9, 6, 5, 5, 4, 4, 4, 4, 4, 4, 4, 4];

/** Orders left unplanned so the management planning queue has work in it. */
const UNPLANNED_BOOKED = 3;

const STATUS_MIX: { status: OrderStatus; count: number }[] = [
  { status: 'delivered', count: 18 },
  { status: 'in-transit', count: 15 },
  { status: 'booked', count: 12 },
  { status: 'collected', count: 9 },
  { status: 'failed', count: 6 },
];

export function buildSeed(): StoreState {
  const rng = mulberry32(SEED);

  // ---- Vehicles -----------------------------------------------------------
  const vehicleRegs = ['RE26 KLM', 'RE26 NPX', 'BK26 TVY', 'BK26 WGD', 'SL76 HRT', 'SL76 JBN'];
  const vehicles: Vehicle[] = vehicleRegs.map((registration, i) => ({
    id: `veh-${pad(i + 1, 2)}`,
    registration,
    type: i < 4 ? 'van' : 'lorry',
    capacity: i < 4 ? 1200 : 7500,
  }));

  // ---- Drivers ------------------------------------------------------------
  const drivers: Driver[] = Array.from({ length: 12 }, (_, i) => ({
    id: `drv-${pad(i + 1, 2)}`,
    name: `${FIRST_NAMES[i]} ${LAST_NAMES[i]}`,
    vehicleId: vehicles[i % vehicles.length].id,
    phone: mobile(rng),
    hoursToday: int(rng, 0, 16) / 2,
  }));

  // ---- Customers ----------------------------------------------------------
  const customers: Customer[] = CUSTOMER_NAMES.map((name, i) => ({
    id: `cus-${pad(i + 1, 2)}`,
    name,
    address: address(rng, i % 4 === 0),
    phone: i % 3 === 0 ? landline(rng) : mobile(rng),
  }));

  // ---- Suppliers ----------------------------------------------------------
  const suppliers: Supplier[] = SUPPLIER_NAMES.map((name, i) => ({
    id: `sup-${pad(i + 1, 2)}`,
    name,
    address: address(rng, i % 3 !== 0),
    account: `SUP-${pad(1400 + i * 17, 4)}`,
  }));

  // ---- Orders -------------------------------------------------------------
  const statusPool = shuffle(
    rng,
    STATUS_MIX.flatMap(({ status, count }) => Array.from({ length: count }, () => status)),
  );

  const orders: Order[] = statusPool.map((status, i) => {
    const reference = `FDL-2026-${pad(4821 + i, 6)}`;
    const customer = customers[int(rng, 0, customers.length - 1)];
    const hasSupplier = rng() < 0.7;
    const supplier = hasSupplier ? suppliers[int(rng, 0, suppliers.length - 1)] : undefined;

    // Settled work was booked earlier in the week, fresh work later in it.
    const dayIndex =
      status === 'delivered' || status === 'failed'
        ? int(rng, 0, 2)
        : status === 'booked'
          ? int(rng, 3, 4)
          : int(rng, 2, 4);

    const parcelCount = int(rng, 1, 3);
    const parcels: Parcel[] = Array.from({ length: parcelCount }, (_, p) => ({
      id: `pcl-${pad(i + 1, 2)}-${p + 1}`,
      reference: `${reference}-${p + 1}`,
      weightKg: Math.round((0.5 + rng() * 24) * 10) / 10,
      description: pick(rng, PARCEL_DESCRIPTIONS),
    }));

    return {
      id: `ord-${pad(i + 1, 2)}`,
      reference,
      customerId: customer.id,
      supplierId: supplier?.id,
      collection: cloneAddress(supplier ? supplier.address : DEPOT),
      delivery: cloneAddress(customer.address),
      parcels,
      status,
      bookedAt: isoAt(WEEK_DATES[dayIndex], hhmm(int(rng, 8 * 60, 17 * 60))),
      // Everything already planned is due today, the rest rolls into next week.
      dueAt: REFERENCE_DATE,
    };
  });

  const byId = new Map(orders.map((o) => [o.id, o]));

  // ---- Routes -------------------------------------------------------------
  // Settled stops are sequenced first, then work in progress, then work not yet
  // collected, which is how a run sheet reads part way through the day.
  const stopRank: Record<OrderStatus, number> = {
    delivered: 0,
    failed: 0,
    'in-transit': 1,
    collected: 1,
    booked: 2,
  };

  const bookedOrders = orders.filter((o) => o.status === 'booked');
  const unplanned = new Set(bookedOrders.slice(0, UNPLANNED_BOOKED).map((o) => o.id));
  for (const order of orders) {
    if (unplanned.has(order.id)) order.dueAt = '2026-08-31';
  }

  const planned = orders.filter((o) => !unplanned.has(o.id));
  const counts = shuffle(rng, STOP_COUNTS);

  // Two runs have not left the depot yet, so they may only hold work that is
  // still open. They give the driver screens a run waiting to be started.
  const NOT_STARTED = new Set([5, 11]);
  const settled = (o: Order) => o.status === 'delivered' || o.status === 'failed';
  const open = shuffle(rng, planned.filter((o) => !settled(o)).map((o) => o.id));

  const openNeeded = [...NOT_STARTED].reduce((n, i) => n + counts[i], 0);
  const rest = shuffle(rng, [
    ...planned.filter((o) => settled(o)).map((o) => o.id),
    ...open.slice(openNeeded),
  ]);

  const allocation: string[][] = [];
  let openCursor = 0;
  let restCursor = 0;
  for (let i = 0; i < drivers.length; i += 1) {
    if (NOT_STARTED.has(i)) {
      allocation.push(open.slice(openCursor, openCursor + counts[i]));
      openCursor += counts[i];
    } else {
      allocation.push(rest.slice(restCursor, restCursor + counts[i]));
      restCursor += counts[i];
    }
  }

  const routes: DeliveryRoute[] = drivers.map((driver, i) => {
    const routeId = `rte-${pad(i + 1, 2)}`;

    const sequenced = allocation[i]
      .map((id) => byId.get(id) as Order)
      .sort((a, b) => stopRank[a.status] - stopRank[b.status]);

    let minutes = 8 * 60 + int(rng, 0, 45);
    const stops: RouteStop[] = sequenced.map((order, s) => {
      minutes += s === 0 ? 0 : int(rng, 20, 45);
      const eta = hhmm(minutes);
      const done = settled(order);

      order.routeId = routeId;
      // A booked stop is planned but not yet collected, so no driver has custody.
      if (order.status !== 'booked') order.driverId = driver.id;

      if (order.status === 'delivered') {
        const capturedAt = isoAt(REFERENCE_DATE, eta);
        const recipientKind = RECIPIENT_KINDS[int(rng, 0, RECIPIENT_KINDS.length - 1)];
        order.deliveredAt = capturedAt;
        order.pod = {
          recipientKind,
          recipientNote: RECIPIENT_NOTES[recipientKind],
          photoPlaceholder: rng() < 0.4,
          capturedAt,
        } satisfies ProofOfDelivery;
      }

      return { orderId: order.id, sequence: s + 1, eta, completed: done };
    });

    const route: DeliveryRoute = {
      id: routeId,
      reference: `RUN-2026-08-28-${pad(i + 1, 2)}`,
      driverId: driver.id,
      date: REFERENCE_DATE,
      stops,
    };
    if (!NOT_STARTED.has(i)) {
      route.startedAt = isoAt(REFERENCE_DATE, hhmm(7 * 60 + int(rng, 0, 40)));
    }
    return route;
  });

  // ---- Exceptions ---------------------------------------------------------
  // Every failed order carries one, and the remainder are spread over work that
  // hit a problem but recovered.
  const failedOrders = orders.filter((o) => o.status === 'failed');
  const otherOrders = shuffle(
    rng,
    orders.filter((o) => o.status !== 'failed' && o.status !== 'booked'),
  );
  const exceptionOrders = [...failedOrders, ...otherOrders.slice(0, 20 - failedOrders.length)];

  const reasons: ExceptionReason[] = [
    'access-blocked', 'recipient-absent', 'parcel-damaged',
    'address-wrong', 'refused', 'vehicle-issue',
  ];
  const raisers: Role[] = ['driver', 'driver', 'driver', 'customer', 'supplier', 'management'];

  // Nothing may be raised before the order it complains about exists. The window
  // runs from the moment of booking to the close of business on the reference
  // date, and a failed delivery is only ever raised on the day of the run.
  const LAST_RAISED = 4 * MINUTES_PER_DAY + 18 * 60;
  const RUN_DAY_OPENS = 4 * MINUTES_PER_DAY + 8 * 60;

  const exceptions: DeliveryException[] = exceptionOrders.map((order, i) => {
    const reason = reasons[i % reasons.length];
    const booked = weekMinutes(order.bookedAt);
    const earliest = order.status === 'failed' ? Math.max(booked, RUN_DAY_OPENS) : booked;
    return {
      id: `exc-${pad(i + 1, 2)}`,
      orderId: order.id,
      reason,
      raisedBy: order.status === 'failed' ? 'driver' : raisers[i % raisers.length],
      raisedAt: fromWeekMinutes(int(rng, earliest, Math.max(earliest, LAST_RAISED))),
      note: EXCEPTION_NOTES[reason],
      // Eleven are closed off, the remaining nine are live work for the
      // management exceptions screen.
      resolved: i >= 5 && i < 16,
    };
  });

  // ---- Users --------------------------------------------------------------
  const users: User[] = [];
  const userName = (i: number) =>
    `${FIRST_NAMES[(i + 5) % FIRST_NAMES.length]} ${LAST_NAMES[(i + 7) % LAST_NAMES.length]}`;
  const emailOf = (name: string) =>
    `${name.toLowerCase().replace(/[^a-z]+/g, '.')}@fastdeliverylogistics.co.uk`;

  const addUser = (
    role: Role,
    name: string,
    isDemoLogin: boolean,
    linkedId?: string,
    active = true,
  ) => {
    users.push({
      id: `usr-${pad(users.length + 1, 2)}`,
      name,
      role,
      email: emailOf(name),
      active,
      linkedId,
      isDemoLogin,
    });
  };

  // Three administrators.
  for (let i = 0; i < 3; i += 1) addUser('admin', userName(i), i === 0);
  // Two management users.
  for (let i = 0; i < 2; i += 1) addUser('management', userName(i + 3), i === 0);
  // Three supplier contacts, one of them deactivated for the admin screens.
  for (let i = 0; i < 3; i += 1) {
    addUser('supplier', userName(i + 5), i === 0, suppliers[i].id, i !== 2);
  }
  // Four customer contacts.
  for (let i = 0; i < 4; i += 1) {
    addUser('customer', userName(i + 8), i === 0, customers[i].id);
  }
  // Three drivers, reusing the driver records so a run sheet resolves.
  for (let i = 0; i < 3; i += 1) {
    addUser('driver', drivers[i].name, i === 0, drivers[i].id, i !== 2);
  }

  // ---- The demo customer must have settled work -----------------------------
  // Every order draws its customer at random, so the account behind the demo
  // customer sign-in can end up holding only open bookings, as cus-01 did.
  // Delivery history (UR-13) is then the one screen with nothing to show: no
  // completed delivery, and no proof of delivery behind it, which is exactly
  // what that screen exists to demonstrate.
  //
  // One delivered order and one failed order are moved onto the account after
  // the routes are built, so each keeps the driver, the run, the timestamps
  // and (for the delivered one) the proof already attached to it. Only the
  // account and the delivery address change, so the overall status mix, the
  // route allocation and the proof count are all untouched.
  const demoCustomer = customers[0];
  for (const status of ['delivered', 'failed'] as const) {
    if (orders.some((o) => o.customerId === demoCustomer.id && o.status === status)) continue;
    const donor = orders.find(
      (o) => o.status === status && o.customerId !== demoCustomer.id,
    );
    if (!donor) continue;
    donor.customerId = demoCustomer.id;
    donor.delivery = cloneAddress(demoCustomer.address);
  }

  return {
    users,
    customers,
    suppliers,
    drivers,
    vehicles,
    orders,
    routes,
    exceptions,
    session: null,
    motion: 'stationary',
  };
}
