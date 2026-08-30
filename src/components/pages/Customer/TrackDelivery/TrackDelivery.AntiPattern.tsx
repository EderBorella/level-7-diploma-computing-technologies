import { useCustomerScope } from '../customerData';
import styles from './TrackDelivery.AntiPattern.module.css';

/**
 * Tracking a delivery, done badly. A deliberate teaching example.
 *
 * A sibling of `TrackDelivery`, not a variant. The real screen answers one
 * question (where is my parcel) with a timeline, a map and a due time. This
 * one has the same information and answers nothing: no progress indicator, no
 * imagery, internal status codes instead of plain English, a fixed 720px
 * width that forces a phone to scroll sideways, and a link that is
 * indistinguishable from the text around it.
 *
 * It reads the same order, from the same scoped store, as the real screen.
 *
 * What it gets wrong, in the terms Task 3a asks for:
 *
 * | Principle | The real screen | This one |
 * |---|---|---|
 * | Mix of content types | Timeline, map, text | Text only |
 * | Informative content | Plain English status | Raw field names and codes |
 * | Consistency across screen sizes | Reflows to 390px | Fixed 720px, scrolls sideways |
 * | Interface clearly visible | The next action is a button | A link that looks like prose |
 * | Content prioritisation | The status leads | Everything at one weight |
 *
 * Do not copy anything from this file.
 */
export function TrackDeliveryAntiPattern() {
  const scope = useCustomerScope();
  const order = scope.orders[0];

  if (!order) return <div className={styles.page}>No order.</div>;

  return (
    <div className={styles.page}>
      {/* Not a heading, and it names the record rather than the question the
          customer arrived with. */}
      <div className={styles.title}>Consignment record</div>

      <p className={styles.prose}>
        {`Consignment ${order.reference} was created on ${order.bookedAt} against account ` +
          `${order.customerId} and currently carries the status code ${order.status.toUpperCase()} ` +
          `with a scheduled fulfilment date of ${order.dueAt}. The consignment comprises ` +
          `${order.parcels.length} unit(s) with an aggregate declared mass of ` +
          `${order.parcels.reduce((sum, parcel) => sum + parcel.weightKg, 0).toFixed(1)}kg. ` +
          `Allocation to a delivery resource ${order.driverId ? 'has been effected' : 'remains pending'} ` +
          `and the consignment ${order.routeId ? 'is sequenced on a planned round' : 'is not yet sequenced'}. ` +
          'Any query regarding this record should be directed to the operations desk quoting ' +
          'the reference above. Please note that status codes are updated asynchronously and ' +
          'may not reflect the real-time position of the vehicle at the time of reading.'}
      </p>

      {/* The record as the system stores it, field names and all. */}
      <pre className={styles.dump}>
        {[
          `order_id:        ${order.id}`,
          `status:          ${order.status}`,
          `due_at:          ${order.dueAt}`,
          `driver_id:       ${order.driverId ?? 'NULL'}`,
          `route_id:        ${order.routeId ?? 'NULL'}`,
          `delivery_line1:  ${order.delivery.line1}`,
          `delivery_town:   ${order.delivery.town}`,
          `delivery_pcode:  ${order.delivery.postcode}`,
        ].join('\n')}
      </pre>

      <p className={styles.prose}>
        {'To raise a query '}
        {/* Underline removed and the same colour as the prose, so the one
            action on the screen is invisible as an action. */}
        <a href="#raise" className={styles.link}>
          click here
        </a>
        {'.'}
      </p>
    </div>
  );
}
