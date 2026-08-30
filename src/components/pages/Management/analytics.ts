import { REFERENCE_DATE, WEEK_DATES } from '../../../data/seed';
import { EXCEPTION_PRESETS } from '../../../data/reference';
import type { ChartDatum, ChartSeries } from '../../organisms';
import type { DeliveryException, ExceptionReason, Order, StoreState } from '../../../types/domain';

/**
 * Every figure the management screens show is worked out here, from the store
 * and nowhere else. Nothing on a dashboard is written down by hand: if the
 * seed changes, or a walkthrough resolves an exception, the numbers move with
 * it. Keeping the sums in one module also means they can be unit tested
 * without rendering anything.
 */

/** The date part of an ISO instant, e.g. "2026-08-28". */
export const dayOf = (iso: string): string => iso.slice(0, 10);

/** UK convention throughout: DD/MM/YYYY. */
export function formatDate(iso: string): string {
  const [year, month, day] = dayOf(iso).split('-');
  return `${day}/${month}/${year}`;
}

/** Whole-tenth percentages, guarding against a total of nothing. */
export function rate(value: number, total: number): string {
  if (!(total > 0)) return '0%';
  return `${Math.round((value / total) * 1000) / 10}%`;
}

/** Monday to Friday, short enough to sit under a chart tick. */
const WEEKDAY_NAMES = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'];

export const weekdayLabel = (iso: string): string => {
  const index = WEEK_DATES.indexOf(dayOf(iso));
  if (index < 0) return formatDate(iso);
  return `${WEEKDAY_NAMES[index]} ${dayOf(iso).slice(8)}`;
};

/** The driver-facing wording for a reason, so one vocabulary is used throughout. */
const REASON_LABELS: Record<string, string> = Object.fromEntries(
  EXCEPTION_PRESETS.map(preset => [preset.reason, preset.label]),
);

export const reasonLabel = (reason: ExceptionReason): string => REASON_LABELS[reason] ?? reason;

/** Reasons in a fixed order, so the donut segments never reshuffle between renders. */
const REASON_ORDER = EXCEPTION_PRESETS.map(preset => preset.reason as ExceptionReason);

export type PerformanceFigures = {
  /** Deliveries attempted today: settled one way or the other. */
  attempts: number;
  delivered: number;
  failed: number;
  /** Delivered at the planned ETA with no exception raised along the way. */
  onTime: number;
  onTimeRate: string;
  failedRate: string;
  activeDrivers: number;
  totalDrivers: number;
  /** Orders still moving or still waiting to be collected. */
  inFlight: number;
  /** The day everything above is measured on, already formatted. */
  today: string;
};

/**
 * The headline figures for the landing screen.
 *
 * "On time" means the drop was completed at or before its planned ETA and
 * nothing went wrong on the way to it: an exception against an order is a
 * service failure even when the parcel eventually arrived, so it does not
 * count as a clean delivery.
 */
export function performanceFigures(state: StoreState): PerformanceFigures {
  const withException = new Set(state.exceptions.map(exception => exception.orderId));

  const delivered = state.orders.filter(
    order => order.status === 'delivered' && dayOf(order.deliveredAt ?? '') === REFERENCE_DATE,
  );
  const failed = state.orders.filter(order => order.status === 'failed');
  const attempts = delivered.length + failed.length;
  const onTime = delivered.filter(order => !withException.has(order.id)).length;

  const startedRoutes = state.routes.filter(route => route.startedAt);
  const activeDrivers = new Set(startedRoutes.map(route => route.driverId));

  return {
    attempts,
    delivered: delivered.length,
    failed: failed.length,
    onTime,
    onTimeRate: rate(onTime, attempts),
    failedRate: rate(failed.length, attempts),
    activeDrivers: activeDrivers.size,
    totalDrivers: state.drivers.length,
    inFlight: state.orders.filter(
      order => order.status === 'in-transit' || order.status === 'collected',
    ).length,
    today: formatDate(REFERENCE_DATE),
  };
}

/**
 * Completed drops per driver, biggest first. Only drivers who actually
 * delivered something appear: a bar of nothing tells the reader nothing.
 * First names keep the axis readable at the width the chart is drawn.
 */
export function deliveriesByDriver(state: StoreState): ChartDatum[] {
  const tally = new Map<string, number>();
  for (const order of state.orders) {
    if (order.status !== 'delivered' || !order.driverId) continue;
    tally.set(order.driverId, (tally.get(order.driverId) ?? 0) + 1);
  }

  return state.drivers
    .filter(driver => (tally.get(driver.id) ?? 0) > 0)
    .map(driver => ({
      label: driver.name.split(' ')[0],
      value: tally.get(driver.id) ?? 0,
    }))
    .sort((a, b) => b.value - a.value || a.label.localeCompare(b.label, 'en-GB'));
}

/**
 * The week behind today: how much work came in each day, against how much of
 * it went wrong. Two lines rather than one, because the volume on its own
 * does not say whether the operation coped with it.
 */
export function weekSeries(state: StoreState): ChartSeries[] {
  const countByDay = (dates: string[], stamps: string[]) =>
    dates.map(date => ({
      label: weekdayLabel(date),
      value: stamps.filter(stamp => dayOf(stamp) === date).length,
    }));

  return [
    {
      name: 'Orders booked',
      points: countByDay(WEEK_DATES, state.orders.map(order => order.bookedAt)),
    },
    {
      name: 'Exceptions raised',
      points: countByDay(WEEK_DATES, state.exceptions.map(exception => exception.raisedAt)),
    },
  ];
}

export type PeriodId = 'today' | 'recent' | 'week';

export type Period = {
  id: PeriodId;
  /** The wording in the picker. */
  label: string;
  /** The same window as a lower-case phrase, to drop into a sentence. */
  blurb: string;
  dates: string[];
};

/** The three windows the customer service screen can be looked at through. */
export const PERIODS: Period[] = [
  {
    id: 'today',
    label: `Today, ${formatDate(REFERENCE_DATE)}`,
    blurb: `today, ${formatDate(REFERENCE_DATE)}`,
    dates: WEEK_DATES.slice(4),
  },
  {
    id: 'recent',
    label: 'Yesterday and today',
    blurb: 'yesterday and today',
    dates: WEEK_DATES.slice(3),
  },
  {
    id: 'week',
    label: `The working week, ${formatDate(WEEK_DATES[0])} to ${formatDate(REFERENCE_DATE)}`,
    blurb: `the working week to ${formatDate(REFERENCE_DATE)}`,
    dates: WEEK_DATES,
  },
];

export const periodFor = (id: PeriodId): Period =>
  PERIODS.find(period => period.id === id) ?? PERIODS[2];

export type ServiceCustomerRow = {
  customerId: string;
  name: string;
  bookings: number;
  complaints: number;
  repeat: boolean;
};

export type ServiceFigures = {
  period: Period;
  /** Exceptions raised inside the window, whoever raised them. */
  complaints: DeliveryException[];
  complaintCount: number;
  resolvedCount: number;
  resolvedRate: string;
  /** Distinct customers with at least one complaint against their order. */
  affectedCustomers: number;
  /** Orders booked inside the window. */
  bookings: number;
  /** Distinct customers who booked at all inside the window. */
  bookingCustomers: number;
  /** Bookings from customers who booked more than once inside the window. */
  repeatBookings: number;
  repeatCustomers: number;
  /**
   * How many of the customers who booked came back for another, as a
   * percentage.
   *
   * Measured over customers rather than over bookings. Dividing repeat
   * bookings by all bookings is arithmetically correct but says almost
   * nothing: with sixty orders spread across fifteen accounts nearly every
   * customer books twice, so that reading sits at or near 100% whatever the
   * business actually does. The share of customers who returned moves with
   * the thing management is asking about.
   */
  repeatRate: string;
  byReason: ChartDatum[];
  rows: ServiceCustomerRow[];
};

/**
 * Complaints and repeat business over a chosen window.
 *
 * A complaint here is an exception raised against an order, whether the
 * driver, the customer, the supplier or the office logged it, the customer
 * felt it. A repeat booking is one placed by a customer who has booked with
 * us more than once inside the same window, which is the crude but honest
 * measure of whether they came back.
 */
export function serviceFigures(state: StoreState, periodId: PeriodId): ServiceFigures {
  const period = periodFor(periodId);
  const inPeriod = new Set(period.dates);

  const complaints = state.exceptions.filter(exception =>
    inPeriod.has(dayOf(exception.raisedAt)),
  );
  const bookings = state.orders.filter(order => inPeriod.has(dayOf(order.bookedAt)));

  const orderCustomer = new Map(state.orders.map(order => [order.id, order.customerId]));

  const bookingsPerCustomer = new Map<string, number>();
  for (const order of bookings) {
    bookingsPerCustomer.set(
      order.customerId,
      (bookingsPerCustomer.get(order.customerId) ?? 0) + 1,
    );
  }

  const complaintsPerCustomer = new Map<string, number>();
  for (const complaint of complaints) {
    const customerId = orderCustomer.get(complaint.orderId);
    if (!customerId) continue;
    complaintsPerCustomer.set(customerId, (complaintsPerCustomer.get(customerId) ?? 0) + 1);
  }

  const repeatEntries = [...bookingsPerCustomer.entries()].filter(([, count]) => count > 1);
  const repeatBookings = repeatEntries.reduce((sum, [, count]) => sum + count, 0);

  const resolvedCount = complaints.filter(complaint => complaint.resolved).length;

  const rows: ServiceCustomerRow[] = state.customers
    .map(customer => ({
      customerId: customer.id,
      name: customer.name,
      bookings: bookingsPerCustomer.get(customer.id) ?? 0,
      complaints: complaintsPerCustomer.get(customer.id) ?? 0,
      repeat: (bookingsPerCustomer.get(customer.id) ?? 0) > 1,
    }))
    .filter(row => row.bookings > 0 || row.complaints > 0)
    .sort(
      (a, b) =>
        b.complaints - a.complaints ||
        b.bookings - a.bookings ||
        a.name.localeCompare(b.name, 'en-GB'),
    );

  return {
    period,
    complaints,
    complaintCount: complaints.length,
    resolvedCount,
    resolvedRate: rate(resolvedCount, complaints.length),
    affectedCustomers: complaintsPerCustomer.size,
    bookings: bookings.length,
    bookingCustomers: bookingsPerCustomer.size,
    repeatBookings,
    repeatCustomers: repeatEntries.length,
    repeatRate: rate(repeatEntries.length, bookingsPerCustomer.size),
    byReason: REASON_ORDER.map(reason => ({
      label: reasonLabel(reason),
      value: complaints.filter(complaint => complaint.reason === reason).length,
    })).filter(datum => datum.value > 0),
    rows,
  };
}

export type ExceptionFigures = {
  open: number;
  resolved: number;
  total: number;
  raisedToday: number;
  /** Distinct orders currently carrying an unresolved exception. */
  ordersAffected: number;
  oldestOpen?: DeliveryException;
};

/** The state of the exception queue, for the summary above the list. */
export function exceptionFigures(state: StoreState): ExceptionFigures {
  const open = state.exceptions.filter(exception => !exception.resolved);
  const oldestOpen = open
    .slice()
    .sort((a, b) => a.raisedAt.localeCompare(b.raisedAt))[0];

  return {
    open: open.length,
    resolved: state.exceptions.length - open.length,
    total: state.exceptions.length,
    raisedToday: state.exceptions.filter(
      exception => dayOf(exception.raisedAt) === REFERENCE_DATE,
    ).length,
    ordersAffected: new Set(open.map(exception => exception.orderId)).size,
    oldestOpen,
  };
}

export type ReportRow = {
  id: string;
  name: string;
  covers: string;
  period: string;
  /** How many rows the export would carry, counted from the store. */
  rows: number;
};

/** The reports on offer, each one sized from the data behind it. */
export function reportRows(state: StoreState): ReportRow[] {
  const week = `${formatDate(WEEK_DATES[0])} to ${formatDate(REFERENCE_DATE)}`;
  const today = formatDate(REFERENCE_DATE);
  const delivered = state.orders.filter((order: Order) => order.status === 'delivered');

  return [
    {
      id: 'deliveries',
      name: 'Delivery performance',
      covers: 'Every order booked this week, with its status, due date and driver.',
      period: week,
      rows: state.orders.length,
    },
    {
      id: 'proof',
      name: 'Proof of delivery',
      covers: 'Completed drops with the recipient recorded against each one.',
      period: today,
      rows: delivered.length,
    },
    {
      id: 'exceptions',
      name: 'Exceptions and failures',
      covers: 'Every exception raised, its reason, who raised it and whether it is settled.',
      period: week,
      rows: state.exceptions.length,
    },
    {
      id: 'drivers',
      name: 'Driver activity',
      covers: 'Hours worked today and the run each driver is carrying.',
      period: today,
      rows: state.drivers.length,
    },
    {
      id: 'routes',
      name: 'Route summary',
      covers: "Today's runs, their stop counts and how far through each one is.",
      period: today,
      rows: state.routes.length,
    },
    {
      id: 'customers',
      name: 'Customer activity',
      covers: 'Bookings and complaints per customer over the week.',
      period: week,
      rows: state.customers.length,
    },
  ];
}

export type BreakdownRow = {
  /** The driver's name, or the run's reference. */
  id: string;
  name: string;
  /** Deliveries settled one way or the other. */
  attempts: number;
  delivered: number;
  failed: number;
  onTimeRate: string;
  failedRate: string;
};

/**
 * The same rates as the headline figures, cut by whoever or whatever carried
 * the work.
 *
 * UR-04 asks for the on-time and failed rates "by driver and route", which is
 * two cuts of one calculation rather than two calculations. `settledBy` groups
 * the settled orders, and everything after it is the same arithmetic the
 * headline figures use, so a rate here can never disagree with the rate above
 * it.
 *
 * Only groups that actually attempted something appear: a row of zeroes tells
 * the reader nothing, and pads the table with drivers who were not out.
 */
function breakdown(
  state: StoreState,
  keyOf: (order: Order) => string | undefined,
  nameOf: (key: string) => string | undefined,
): BreakdownRow[] {
  const withException = new Set(state.exceptions.map(exception => exception.orderId));
  const groups = new Map<string, Order[]>();

  for (const order of state.orders) {
    if (order.status !== 'delivered' && order.status !== 'failed') continue;
    const key = keyOf(order);
    if (!key) continue;
    groups.set(key, [...(groups.get(key) ?? []), order]);
  }

  return [...groups.entries()]
    .map(([key, orders]) => {
      const delivered = orders.filter(order => order.status === 'delivered');
      const failed = orders.filter(order => order.status === 'failed');
      const onTime = delivered.filter(order => !withException.has(order.id)).length;
      return {
        id: key,
        name: nameOf(key) ?? key,
        attempts: orders.length,
        delivered: delivered.length,
        failed: failed.length,
        onTimeRate: rate(onTime, orders.length),
        failedRate: rate(failed.length, orders.length),
      };
    })
    .sort((a, b) => b.attempts - a.attempts || a.name.localeCompare(b.name, 'en-GB'));
}

/** On-time and failed rates for each driver who attempted a delivery. */
export function performanceByDriver(state: StoreState): BreakdownRow[] {
  const names = new Map(state.drivers.map(driver => [driver.id, driver.name]));
  return breakdown(state, order => order.driverId, key => names.get(key));
}

/** The same rates for each run, which is the other half of UR-04. */
export function performanceByRoute(state: StoreState): BreakdownRow[] {
  const names = new Map(state.routes.map(route => [route.id, route.reference]));
  return breakdown(state, order => order.routeId, key => names.get(key));
}
