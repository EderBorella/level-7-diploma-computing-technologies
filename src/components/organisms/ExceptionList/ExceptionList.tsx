import { useState } from 'react';
import { Badge, Button, Checkbox, Heading, Select, Text } from '../../atoms';
import { ConfirmDialog, EmptyState } from '../../molecules';
import { formatDueAt } from '../../../lib/dates';
import { useFidelity } from '../../../fidelity/fidelityContext';
import { EXCEPTION_PRESETS } from '../../../data/reference';
import type { DeliveryException, ExceptionReason, Order } from '../../../types/domain';
import { ROLE_LABELS } from '../roles';
import styles from './ExceptionList.module.css';

/** The driver-facing wording for each reason, reused wherever a reason is shown. */
const REASON_LABELS: Record<string, string> = Object.fromEntries(
  EXCEPTION_PRESETS.map(preset => [preset.reason, preset.label]),
);

const reasonLabel = (reason: ExceptionReason) => REASON_LABELS[reason] ?? reason;

export type ExceptionListProps = {
  exceptions: DeliveryException[];
  /** Every order the list refers to, so each entry can show its reference. */
  orders: Order[];
  /** Called when an exception is settled. */
  onResolve: (exceptionId: string) => void;
  headingLevel?: 2 | 3;
  className?: string;
};

/**
 * Everything that has gone wrong, with a way to settle it.
 *
 * Resolving asks first: an exception is the record of a failed delivery, and
 * closing one off by a stray tap would quietly lose the fact that it happened.
 * The filters narrow by reason and can bring settled entries back into view,
 * because "what did we close last week" is a real question.
 */
export function ExceptionList({
  exceptions,
  orders,
  onResolve,
  headingLevel = 2,
  className,
}: ExceptionListProps) {
  const { copy } = useFidelity();
  const [reason, setReason] = useState('all');
  const [includeResolved, setIncludeResolved] = useState(false);
  const [pending, setPending] = useState<DeliveryException | null>(null);

  const referenceOf = (orderId: string) =>
    orders.find(order => order.id === orderId)?.reference ?? orderId;

  const shown = exceptions.filter(
    exception =>
      (reason === 'all' || exception.reason === reason) &&
      (includeResolved || !exception.resolved),
  );

  const openCount = exceptions.filter(exception => !exception.resolved).length;

  return (
    <section className={[styles.list, className].filter(Boolean).join(' ')}>
      <Heading level={headingLevel} size="xl">
        Exceptions
      </Heading>

      <Text as="p" size="sm" tone="muted">
        {openCount === 1
          ? '1 exception is still open.'
          : `${openCount} exceptions are still open.`}
      </Text>

      <div className={styles.filters}>
        <Select
          id="exception-reason"
          label="Filter by reason"
          value={reason}
          options={[
            { value: 'all', label: 'Every reason' },
            ...EXCEPTION_PRESETS.map(preset => ({
              value: preset.reason,
              label: preset.label,
            })),
          ]}
          onChange={event => setReason(event.target.value)}
        />
        <Checkbox
          id="exception-include-resolved"
          label="Include exceptions already resolved"
          checked={includeResolved}
          onChange={event => setIncludeResolved(event.target.checked)}
        />
      </div>

      {shown.length === 0 ? (
        <EmptyState
          icon="alert"
          title="Nothing outstanding"
          description="No exceptions match those filters. Widen them, or tick the box to see the ones already settled."
        />
      ) : (
        <ul className={styles.items}>
          {shown.map(exception => (
            <li key={exception.id} className={styles.item}>
              <span className={styles.detail}>
                <span className={styles.headline}>
                  <Text as="span" weight="bold">
                    {reasonLabel(exception.reason)}
                  </Text>
                  <Text as="span" size="sm" tone="muted" mono>
                    {referenceOf(exception.orderId)}
                  </Text>
                </span>
                {exception.note ? (
                  <Text as="span" size="sm">
                    {copy(exception.note)}
                  </Text>
                ) : null}
                <Text as="span" size="sm" tone="muted">
                  {`Raised by ${ROLE_LABELS[exception.raisedBy]} on ${formatDueAt(exception.raisedAt)}`}
                </Text>
              </span>

              <span className={styles.state}>
                {exception.resolved ? (
                  <Badge tone="success" icon="tick">
                    Resolved
                  </Badge>
                ) : (
                  <Badge tone="warning" icon="warning">
                    Open
                  </Badge>
                )}
              </span>

              <span className={styles.action}>
                {exception.resolved ? null : (
                  <Button
                    variant="primary"
                    icon="tick"
                    onClick={() => setPending(exception)}
                  >
                    Resolve
                  </Button>
                )}
              </span>
            </li>
          ))}
        </ul>
      )}

      <ConfirmDialog
        open={pending !== null}
        title="Resolve this exception?"
        description={
          pending
            ? `${reasonLabel(pending.reason)} on ${referenceOf(pending.orderId)} will be marked as settled. The record of it stays on the order.`
            : undefined
        }
        confirmLabel="Resolve"
        cancelLabel="Cancel"
        onConfirm={() => {
          if (pending) onResolve(pending.id);
          setPending(null);
        }}
        onCancel={() => setPending(null)}
      />
    </section>
  );
}
