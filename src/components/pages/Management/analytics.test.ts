import { describe, expect, it } from 'vitest';
import { buildSeed, REFERENCE_DATE, WEEK_DATES } from '../../../data/seed';
import { reducer } from '../../../store/reducer';
import {
  deliveriesByDriver,
  exceptionFigures,
  formatDate,
  performanceByDriver,
  performanceByRoute,
  performanceFigures,
  rate,
  reportRows,
  serviceFigures,
  weekSeries,
} from './analytics';

/**
 * The management screens display nothing they have not counted, so the sums
 * are tested here rather than by reading numbers off a rendered dashboard.
 */

const seed = buildSeed();

describe('formatting', () => {
  it('writes dates the UK way', () => {
    expect(formatDate(REFERENCE_DATE)).toBe('28/08/2026');
    expect(formatDate('2026-08-24T09:15:00.000Z')).toBe('24/08/2026');
  });

  it('gives a whole-tenth percentage, and copes with nothing at all', () => {
    expect(rate(6, 24)).toBe('25%');
    expect(rate(14, 24)).toBe('58.3%');
    expect(rate(1, 0)).toBe('0%');
  });
});

describe('performanceFigures', () => {
  const figures = performanceFigures(seed);

  it('counts today’s attempts from the orders themselves', () => {
    expect(figures.delivered).toBe(18);
    expect(figures.failed).toBe(6);
    expect(figures.attempts).toBe(24);
  });

  it('treats a delivery with an exception against it as not on time', () => {
    expect(figures.onTime).toBeLessThan(figures.delivered);
    expect(figures.onTimeRate).toBe(rate(figures.onTime, figures.attempts));
    expect(figures.failedRate).toBe('25%');
  });

  it('counts a driver as active only once their run has started', () => {
    expect(figures.activeDrivers).toBe(seed.routes.filter(route => route.startedAt).length);
    expect(figures.activeDrivers).toBeLessThan(figures.totalDrivers);
    expect(figures.totalDrivers).toBe(12);
  });
});

describe('deliveriesByDriver', () => {
  const data = deliveriesByDriver(seed);

  it('leaves out drivers who delivered nothing', () => {
    expect(data.length).toBeGreaterThan(0);
    expect(data.every(datum => datum.value > 0)).toBe(true);
  });

  it('adds up to the deliveries completed', () => {
    const total = data.reduce((sum, datum) => sum + datum.value, 0);
    expect(total).toBe(seed.orders.filter(order => order.status === 'delivered').length);
  });

  it('puts the busiest driver first', () => {
    const values = data.map(datum => datum.value);
    expect(values).toEqual([...values].sort((a, b) => b - a));
  });
});

describe('weekSeries', () => {
  const series = weekSeries(seed);

  it('draws two lines over the same five working days', () => {
    expect(series).toHaveLength(2);
    expect(series[0].points).toHaveLength(WEEK_DATES.length);
    expect(series[1].points.map(point => point.label)).toEqual(
      series[0].points.map(point => point.label),
    );
  });

  it('accounts for every order and every exception', () => {
    const booked = series[0].points.reduce((sum, point) => sum + point.value, 0);
    const raised = series[1].points.reduce((sum, point) => sum + point.value, 0);
    expect(booked).toBe(seed.orders.length);
    expect(raised).toBe(seed.exceptions.length);
  });
});

describe('serviceFigures', () => {
  it('narrows as the period narrows', () => {
    const week = serviceFigures(seed, 'week');
    const recent = serviceFigures(seed, 'recent');
    const today = serviceFigures(seed, 'today');

    expect(week.complaintCount).toBeGreaterThan(recent.complaintCount);
    expect(recent.complaintCount).toBeGreaterThan(today.complaintCount);
    expect(week.bookings).toBe(seed.orders.length);
  });

  it('breaks complaints down by reason without losing any', () => {
    const week = serviceFigures(seed, 'week');
    const total = week.byReason.reduce((sum, datum) => sum + datum.value, 0);
    expect(total).toBe(week.complaintCount);
    expect(week.byReason.length).toBeGreaterThan(1);
  });

  it('counts a repeat booking only where a customer booked more than once', () => {
    const today = serviceFigures(seed, 'today');
    expect(today.repeatBookings).toBeLessThanOrEqual(today.bookings);
    expect(today.repeatCustomers).toBeGreaterThan(0);
    expect(today.rows.every(row => row.repeat === row.bookings > 1)).toBe(true);
  });

  it('measures the repeat rate over customers, so it stays informative', () => {
    // Over bookings this sat at 100% in every window, because sixty orders
    // across fifteen accounts means almost everyone books twice. Over
    // customers it moves with the window, which is what UR-05 asks for.
    const today = serviceFigures(seed, 'today');
    const recent = serviceFigures(seed, 'recent');
    const week = serviceFigures(seed, 'week');

    expect(today.repeatRate).toBe('45.5%');
    expect(recent.repeatRate).toBe('75%');
    expect(week.repeatRate).toBe('100%');

    // Never more returning customers than customers who booked at all.
    for (const figures of [today, recent, week]) {
      expect(figures.repeatCustomers).toBeLessThanOrEqual(figures.bookingCustomers);
      expect(figures.bookingCustomers).toBeGreaterThan(0);
    }

    // Widening the window can only ever add customers, never lose them.
    expect(today.bookingCustomers).toBeLessThanOrEqual(recent.bookingCustomers);
    expect(recent.bookingCustomers).toBeLessThanOrEqual(week.bookingCustomers);
  });
});

describe('exceptionFigures', () => {
  it('starts with nine open out of twenty', () => {
    const figures = exceptionFigures(seed);
    expect(figures.open).toBe(9);
    expect(figures.resolved).toBe(11);
    expect(figures.total).toBe(20);
  });

  it('drops one from the open count when an exception is resolved', () => {
    const open = seed.exceptions.find(exception => !exception.resolved);
    expect(open).toBeDefined();
    const next = reducer(seed, { type: 'resolve-exception', exceptionId: open!.id });
    expect(exceptionFigures(next).open).toBe(exceptionFigures(seed).open - 1);
  });
});

describe('reportRows', () => {
  it('sizes every report from the data behind it', () => {
    const rows = reportRows(seed);
    expect(rows.length).toBeGreaterThan(0);
    expect(rows.every(row => row.rows > 0)).toBe(true);
    expect(rows.find(row => row.id === 'exceptions')?.rows).toBe(seed.exceptions.length);
    expect(rows.find(row => row.id === 'deliveries')?.rows).toBe(seed.orders.length);
  });
});

describe('performance broken down by driver and by run', () => {
  it('reports both cuts, which is what UR-04 asks for', () => {
    expect(performanceByDriver(seed).length).toBeGreaterThan(0);
    expect(performanceByRoute(seed).length).toBeGreaterThan(0);
  });

  it('counts every settled delivery exactly once in each cut', () => {
    const settled = seed.orders.filter(
      order => order.status === 'delivered' || order.status === 'failed',
    );
    // Every settled order carries a driver and a run, so neither cut may lose one.
    const byDriver = performanceByDriver(seed).reduce((sum, row) => sum + row.attempts, 0);
    const byRoute = performanceByRoute(seed).reduce((sum, row) => sum + row.attempts, 0);
    expect(byDriver).toBe(settled.length);
    expect(byRoute).toBe(settled.length);
  });

  it('never shows a group that attempted nothing', () => {
    for (const row of [...performanceByDriver(seed), ...performanceByRoute(seed)]) {
      expect(row.attempts).toBeGreaterThan(0);
      expect(row.delivered + row.failed).toBe(row.attempts);
    }
  });

  it('agrees with the headline figures when the cuts are added back up', () => {
    const headline = performanceFigures(seed);
    const failedAcrossRuns = performanceByRoute(seed).reduce((sum, row) => sum + row.failed, 0);
    // The headline counts every failure on the board, and every failure sits on a run.
    expect(failedAcrossRuns).toBe(headline.failed);
  });
});
