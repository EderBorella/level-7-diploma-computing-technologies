import { useSearchParams } from 'react-router-dom';
import { Annotation, Heading, Icon, Link, StatusPill, Text } from '../../../atoms';
import { DataPair, EmptyState, MapPanel, StatCard } from '../../../molecules';
import { useStore } from '../../../../store/storeContext';
import {
  activeOrders,
  deliveryTimeline,
  findStop,
  formatUkDate,
  formatUkTime,
  TIMELINE_WORDS,
  useCustomerScope,
} from '../customerData';
import styles from './TrackDelivery.module.css';

/**
 * Where a customer's delivery has got to (UR-12 / SR-03).
 *
 * The landing screen for a customer, and deliberately the whole of the answer
 * in one place: which delivery, how far along it is, when it is due, and the
 * part of town it is coming to. Everything listed here is drawn from the
 * signed-in account's own orders, `useCustomerScope` does the filtering once
 * so no screen can quietly forget it.
 *
 * On privacy: the driver is named by first name and vehicle registration only.
 * A recipient needs to recognise the van at the door; they do not need an
 * employee's surname or mobile number, and UK GDPR's data minimisation
 * principle says we should not hand it to them.
 */
export function TrackDelivery() {
  const { state } = useStore();
  const { customer, orders } = useCustomerScope();
  const [params] = useSearchParams();

  const active = activeOrders(orders);
  const trackable = active.length > 0 ? active : orders;
  const requested = params.get('order');
  const selected = trackable.find(order => order.id === requested) ?? trackable[0];

  if (!selected) {
    return (
      <div className={styles.page}>
        <div className={styles.heading}>
          <Heading level={1}>Track a delivery</Heading>
          <Text as="p" tone="muted">
            {customer
              ? `Deliveries booked to ${customer.name}.`
              : 'Deliveries booked to your account.'}
          </Text>
        </div>
        <EmptyState
          icon="parcel"
          headingLevel={2}
          title="Nothing on its way just yet"
          description="There is nothing booked against your account at the moment. Book a delivery and it will appear here as soon as it is taken."
          action={
            <Link to="/customer/book" icon="plus" standalone>
              Book a delivery
            </Link>
          }
        />
      </div>
    );
  }

  const placed = findStop(state.routes, selected);
  const eta = placed?.stop.eta;
  const timeline = deliveryTimeline(selected, eta);

  const driver = state.drivers.find(candidate => candidate.id === placed?.route.driverId);
  // First name only. The surname, the mobile number and the driver's own
  // record stay on the staff-facing screens.
  const driverFirstName = driver?.name.split(' ')[0];
  const vehicle = state.vehicles.find(candidate => candidate.id === driver?.vehicleId);

  const parcels = selected.parcels.length;
  const dueTime = formatUkTime(selected.dueAt);

  return (
    <div className={styles.page}>
      <div className={styles.intro}>
        <div className={styles.heading}>
          <Heading level={1}>Track a delivery</Heading>
          <Text as="p" tone="muted">
            {customer
              ? `Deliveries booked to ${customer.name}. You only ever see your own account.`
              : 'Deliveries booked to your account.'}
          </Text>
        </div>
        <Link to="/customer/book" icon="plus" standalone>
          Book a delivery
        </Link>
      </div>

      <div className={styles.stats}>
        <StatCard
          headingLevel={2}
          label="On its way to you"
          value={String(active.length)}
          unit={active.length === 1 ? 'delivery' : 'deliveries'}
          icon="van"
        />
        <StatCard
          headingLevel={2}
          label="Parcels in this delivery"
          value={String(parcels)}
          unit={parcels === 1 ? 'parcel' : 'parcels'}
          icon="parcel"
        />
        <StatCard
          headingLevel={2}
          label="Due"
          value={formatUkDate(selected.dueAt)}
          unit={dueTime ?? (eta ? `about ${eta}` : 'during the day')}
          icon="clock"
        />
      </div>

      <div className={styles.columns}>
        <section className={styles.panel} aria-labelledby="track-progress">
          <div className={styles.panelHead}>
            <Heading level={2} size="xl" id="track-progress">
              {selected.reference}
            </Heading>
            <StatusPill status={selected.status} />
          </div>

          <Text as="p" tone="muted">
            {`Due ${formatUkDate(selected.dueAt)}${
              dueTime ? `, ${dueTime}` : eta ? `, expected about ${eta}` : ''
            }.`}
          </Text>

          <ol className={styles.timeline}>
            {timeline.map(step => (
              <li key={step.key} className={[styles.step, styles[step.state]].join(' ')}>
                <span className={styles.marker} aria-hidden="true">
                  <Icon
                    name={
                      step.state === 'done'
                        ? 'tick'
                        : step.state === 'failed'
                          ? 'cross'
                          : step.state === 'current'
                            ? 'van'
                            : 'clock'
                    }
                    size="sm"
                  />
                </span>
                <span className={styles.stepBody}>
                  <Text as="span" weight="medium">
                    {step.label}
                  </Text>
                  <Text as="span" size="sm" tone="muted">
                    {TIMELINE_WORDS[step.state]}
                    {step.detail ? `, ${step.detail}` : ''}
                  </Text>
                </span>
              </li>
            ))}
          </ol>

          <dl className={styles.facts}>
            <DataPair term="Reference" mono>
              {selected.reference}
            </DataPair>
            <DataPair term="Delivering to">
              {`${selected.delivery.line1}, ${selected.delivery.town} ${selected.delivery.postcode}`}
            </DataPair>
            <DataPair term="Parcels">
              {parcels === 1 ? '1 parcel' : `${parcels} parcels`}
            </DataPair>
            <DataPair term="Booked">{formatUkDate(selected.bookedAt)}</DataPair>
            <DataPair term="Your driver (first name)">
              {driverFirstName ?? 'Not yet allocated'}
            </DataPair>
            <DataPair term="Vehicle registration" mono>
              {vehicle?.registration ?? 'Not yet allocated'}
            </DataPair>
          </dl>

          <Annotation block>
            Only this account&rsquo;s deliveries are listed, and the driver is identified by
            first name and registration alone. UK GDPR data minimisation: a recipient needs to
            recognise the van, not to hold an employee&rsquo;s contact details.
          </Annotation>
        </section>

        <div className={styles.side}>
          <section className={styles.panel} aria-labelledby="track-map">
            <Heading level={2} size="lg" id="track-map">
              Where it is coming to
            </Heading>
            <MapPanel
              image="stop-closeup"
              alt={`The streets around ${selected.delivery.town} ${selected.delivery.postcode}, where the delivery is going.`}
              caption={`Delivery point, ${selected.delivery.town} ${selected.delivery.postcode}`}
              markers={[
                {
                  // The map is a static picture, so this is the middle of the
                  // frame rather than a surveyed position. The caption says so.
                  x: 50,
                  y: 50,
                  tone: 'next',
                  label: `Delivery point: ${selected.delivery.line1}, ${selected.delivery.town} ${selected.delivery.postcode}`,
                },
              ]}
            />
            <Text as="p" size="sm" tone="muted">
              The map shows the delivery point, not the van. We do not publish a driver&rsquo;s
              live position to recipients.
            </Text>
          </section>

          <section className={styles.panel} aria-labelledby="track-problem">
            <Heading level={2} size="lg" id="track-problem">
              Something wrong?
            </Heading>
            <Text as="p" size="sm" tone="muted">
              Tell us what has happened and it reaches the depot straight away.
            </Text>
            <Link
              to={`/customer/issue/${selected.id}`}
              icon="warning"
              standalone
              className={styles.problem}
            >
              {`Report a problem with ${selected.reference}`}
            </Link>
            <Link to="/customer/history" icon="clock" standalone>
              Previous deliveries
            </Link>
          </section>
        </div>
      </div>

      {trackable.length > 1 ? (
        <section className={styles.panel} aria-labelledby="track-others">
          <Heading level={2} size="lg" id="track-others">
            Your other deliveries
          </Heading>
          <Text as="p" size="sm" tone="muted">
            Choose one to track it instead.
          </Text>
          <ul className={styles.others}>
            {trackable.map(order => {
              const current = order.id === selected.id;
              const stop = findStop(state.routes, order);
              return (
                <li key={order.id} className={styles.other}>
                  <Link
                    to={`/customer?order=${order.id}`}
                    trailingIcon={current ? undefined : 'chevron-right'}
                    className={styles.otherLink}
                    aria-current={current ? 'true' : undefined}
                  >
                    {current ? `${order.reference}, tracking now` : order.reference}
                  </Link>
                  <Text as="span" size="sm" tone="muted">
                    {`${order.delivery.town} ${order.delivery.postcode}`}
                  </Text>
                  <Text as="span" size="sm" tone="muted">
                    {stop ? `Expected about ${stop.stop.eta}` : 'Time to be confirmed'}
                  </Text>
                  <StatusPill status={order.status} />
                </li>
              );
            })}
          </ul>
        </section>
      ) : null}
    </div>
  );
}
