import { useState } from 'react';
import { useParams } from 'react-router-dom';
import { Annotation, Heading, Link, StatusPill, Text, Textarea } from '../../../atoms';
import type { IconName } from '../../../atoms';
import { Alert, Breadcrumb, DataPair, PresetGrid } from '../../../molecules';
import type { PresetOption } from '../../../molecules';
import { useStore } from '../../../../store/storeContext';
import { exceptionPresetsFor } from '../../../../data/reference';
import { REFERENCE_DATE } from '../../../../data/seed';
import type { DeliveryException, ExceptionReason } from '../../../../types/domain';
import { formatUkDate, formatUkTime, useCustomerScope } from '../customerData';
import styles from './ReportIssue.module.css';

/**
 * A glyph for each preset. The word is always shown beside it -
 * the icon is there to make the tile findable at a glance, never to carry the
 * meaning on its own.
 */
const PRESET_ICONS: Record<string, IconName> = {
  'recipient-absent': 'user',
  'access-blocked': 'warning',
  'parcel-damaged': 'parcel',
  'address-wrong': 'pin',
  refused: 'cross',
  'vehicle-issue': 'van',
};

/** The moment a customer-raised problem is stamped with. Fixed, never the clock. */
const RAISED_AT = `${REFERENCE_DATE}T10:30:00.000Z`;

/**
 * Reporting a problem with a delivery (UR-17 / SR-16).
 *
 * The whole screen is one decision: which thing has gone wrong. The reasons
 * are drawn from the same shared list the driver's screens use, so a problem
 * reported by a customer and one reported at the door arrive in the depot in
 * the same shape and can be counted together.
 *
 * The customer is offered only the reasons they can speak to first hand.
 * "Vehicle problem", "Cannot access" and "Nobody in" are the driver's
 * observations from the kerbside: a customer has no way of knowing them, and
 * offering the choice invites a report the office cannot act on. The filter
 * lives in `REPORTABLE_REASONS`, so the two screens cannot drift apart.
 *
 * Choosing a reason is what raises the problem, which is what keeps the task
 * inside three clicks: the delivery, Report a problem, the reason. The note is
 * optional and typed before the reason, so the last click is always the one
 * that commits.
 */
export function ReportIssue() {
  const { id } = useParams();
  const { state, dispatch } = useStore();
  const { customer, orders } = useCustomerScope();
  const [note, setNote] = useState('');
  const [raised, setRaised] = useState<DeliveryException | null>(null);

  // Scoped, not merely looked up. An order id belonging to another customer
  // finds nothing here, so a guessed address discloses nothing.
  const order = orders.find(candidate => candidate.id === id);

  if (!order) {
    return (
      <div className={styles.page}>
        <Breadcrumb
          items={[{ label: 'Track a delivery', to: '/customer' }, { label: 'Report a problem' }]}
        />
        <Heading level={1}>Report a problem</Heading>
        <Alert tone="warning" title="That delivery is not on your account" headingLevel={2}>
          <Text as="p" size="sm">
            We can only show you deliveries booked to your own account. Choose one from your
            deliveries and report the problem from there.
          </Text>
        </Alert>
        <Link to="/customer" icon="pin" standalone>
          Back to your deliveries
        </Link>
      </div>
    );
  }

  const options: PresetOption<ExceptionReason>[] = exceptionPresetsFor('customer').map(preset => ({
    value: preset.reason as ExceptionReason,
    label: preset.label,
    icon: PRESET_ICONS[preset.reason] ?? 'warning',
    description: preset.hint,
  }));

  const raise = (reason: ExceptionReason) => {
    const exception: DeliveryException = {
      id: `exc-cus-${state.exceptions.length + 1}`,
      orderId: order.id,
      reason,
      raisedBy: 'customer',
      raisedAt: RAISED_AT,
      note: note.trim() || undefined,
      resolved: false,
    };
    dispatch({ type: 'raise-exception', exception });
    setRaised(exception);
  };

  const chosenLabel = raised
    ? (exceptionPresetsFor('customer').find(preset => preset.reason === raised.reason)?.label ?? raised.reason)
    : undefined;

  const dueTime = formatUkTime(order.dueAt);

  return (
    <div className={styles.page}>
      <Breadcrumb
        items={[{ label: 'Track a delivery', to: '/customer' }, { label: 'Report a problem' }]}
      />

      <div className={styles.heading}>
        <Heading level={1}>Report a problem</Heading>
        <Text as="p" tone="muted">
          {`Tell us what has gone wrong with ${order.reference} and it reaches the depot straight away.`}
        </Text>
      </div>

      <section className={styles.panel} aria-labelledby="issue-order">
        <div className={styles.panelHead}>
          <Heading level={2} size="lg" id="issue-order">
            The delivery
          </Heading>
          <StatusPill status={order.status} />
        </div>
        <dl className={styles.facts}>
          <DataPair term="Reference" mono>
            {order.reference}
          </DataPair>
          <DataPair term="Delivering to">
            {`${order.delivery.town} ${order.delivery.postcode}`}
          </DataPair>
          <DataPair term="Due">
            {`${formatUkDate(order.dueAt)}${dueTime ? `, ${dueTime}` : ''}`}
          </DataPair>
          <DataPair term="Account">{customer?.name ?? 'Your account'}</DataPair>
        </dl>
      </section>

      {raised ? (
        <Alert
          tone="success"
          headingLevel={2}
          title={`Problem reported, ${chosenLabel}`}
          action={
            <Link to="/customer" icon="pin" standalone>
              Back to your deliveries
            </Link>
          }
        >
          <Text as="p" size="sm">
            {`Raised against ${order.reference} on ${formatUkDate(raised.raisedAt)} at ${
              formatUkTime(raised.raisedAt) ?? '10:30'
            }. The depot has it and will be in touch.`}
          </Text>
          {raised.note ? (
            <Text as="p" size="sm" tone="muted">
              {`Your note: ${raised.note}`}
            </Text>
          ) : null}
        </Alert>
      ) : (
        <section className={styles.panel} aria-labelledby="issue-reason">
          <Heading level={2} size="lg" id="issue-reason">
            What has gone wrong?
          </Heading>
          <Text as="p" size="sm" tone="muted">
            Add a note first if there is anything we should know, then choose the reason. Choosing
            a reason sends the report.
          </Text>

          <Textarea
            id="issue-note"
            label="Anything you would like to add"
            hint="Optional. A sentence is plenty."
            rows={3}
            value={note}
            onChange={event => setNote(event.target.value)}
          />

          <PresetGrid<ExceptionReason>
            label="Reason for the report"
            options={options}
            columns={3}
            onSelect={raise}
          />

          <Link to="/customer" icon="arrow-left" standalone>
            Cancel and go back
          </Link>
        </section>
      )}

      <Annotation block>
        The reasons a customer can speak to first hand, drawn from the same shared list the
        driver uses, so a problem reported by a customer and one reported at the door are
        counted as the same thing. The kerbside reasons (a locked gate, a breakdown) are the
        driver's to report, not the customer's. Three clicks from the landing screen: the
        delivery, Report a problem, the reason.
      </Annotation>
    </div>
  );
}
