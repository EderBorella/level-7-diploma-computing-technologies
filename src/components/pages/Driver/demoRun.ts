import { buildSeed } from '../../../data/seed';

/**
 * The demo driver's run, resolved from the seed so the stories can open real
 * addresses rather than invented ones. The seed is deterministic, so these
 * ids are the same on every run of Storybook.
 */
const seed = buildSeed();

const driverUser = seed.users.find(user => user.role === 'driver' && user.isDemoLogin);
const route =
  seed.routes.find(candidate => candidate.driverId === driverUser?.linkedId) ?? seed.routes[0];

const openStop = route.stops.find(stop => !stop.completed) ?? route.stops[0];
const settledStop = route.stops.find(stop => stop.completed) ?? route.stops[0];

export const demoRun = {
  reference: route.reference,
  /** The first stop still to be worked, what a driver actually opens. */
  openOrderId: openStop?.orderId,
  /** A stop already settled, for showing the amend path. */
  settledOrderId: settledStop?.orderId,
};
