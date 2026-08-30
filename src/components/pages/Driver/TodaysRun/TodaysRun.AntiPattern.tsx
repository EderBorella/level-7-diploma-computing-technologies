import { useStore } from '../../../../store/storeContext';
import styles from './TodaysRun.AntiPattern.module.css';

/**
 * The driver's run sheet, done badly. A deliberate teaching example.
 *
 * This is a sibling of `TodaysRun`, not a variant of it, because the
 * violations are structural rather than cosmetic: the icons are gone, the
 * hierarchy is collapsed, the status is a bare word, the tap targets are a
 * third of the size, and the type scale is fixed in px so the browser's font
 * setting does nothing. None of that can be expressed as a prop on the real
 * component without corrupting the real component.
 *
 * It renders the same run, from the same store, as the real screen, so the
 * two can be put side by side and the only difference is the design.
 *
 * What it gets wrong, in the terms Task 3a asks for:
 *
 * | Principle | The real screen | This one |
 * |---|---|---|
 * | Legible content | Relative type, 4.5:1 or better | 11px fixed, 2.1:1 grey |
 * | Use of icons | Every action carries one | None at all |
 * | Touchscreen use | 48px minimum targets | 22px, crowded together |
 * | Content prioritisation | Next stop first, status pilled | One flat list, no emphasis |
 * | Zoom and user control | Scales with the browser setting | Fixed px defeats it |
 * | Interface clearly visible | Colour and shape carry status | Grey word among grey words |
 *
 * Do not copy anything from this file.
 */
export function TodaysRunAntiPattern() {
  const { state } = useStore();

  // The demo driver's own run, so this shows exactly what the real screen shows.
  const route = state.routes.find(candidate => candidate.driverId === 'drv-01');
  const driver = state.drivers.find(candidate => candidate.id === 'drv-01');

  if (!route) return <div className={styles.page}>No run.</div>;

  return (
    <div className={styles.page}>
      {/* Not a heading element at all, so the screen has no structure to
          navigate by and a screen reader finds nothing to jump to. */}
      <div className={styles.title}>
        {`Run ${route.reference} ${driver?.name ?? ''} stops ${route.stops.length}`}
      </div>

      {route.stops.map(stop => {
        const order = state.orders.find(candidate => candidate.id === stop.orderId);
        if (!order) return null;
        return (
          // A div, not a list item, and not a link, the row is not the tap
          // target, so the driver must hit one of the small buttons instead.
          <div key={stop.orderId} className={styles.row}>
            {`${stop.sequence}. ${order.delivery.line1}, ${order.delivery.town} ` +
              `${order.delivery.postcode} - ${order.reference} - ${order.parcels.length}p - ` +
              `eta ${stop.eta} - `}
            <span className={styles.status}>{order.status}</span>{' '}
            <button type="button" className={styles.action}>
              Open
            </button>
            <button type="button" className={styles.action}>
              POD
            </button>
            <button type="button" className={styles.action}>
              Prob
            </button>
          </div>
        );
      })}

      <p className={styles.blurb}>
        Please ensure that all stops are completed in the sequence shown above and that proof
        of delivery is captured at each drop before proceeding to the next address, noting
        that any exception must be reported at the time it occurs rather than at the end of
        the round, and that the run may not be closed until every stop has been marked with
        an outcome, whether that outcome is a completed delivery or a failure, and that any
        parcel returned to the depot must be recorded against the original consignment
        reference and not against the run itself.
      </p>
    </div>
  );
}
