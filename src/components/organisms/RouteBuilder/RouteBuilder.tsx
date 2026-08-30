import { useId, useLayoutEffect, useRef, useState } from 'react';
import { Annotation, Button, Heading, Text, VisuallyHidden } from '../../atoms';
import { EmptyState } from '../../molecules';
import { useFidelity } from '../../../fidelity/fidelityContext';
import type { Address } from '../../../types/domain';
import styles from './RouteBuilder.module.css';

export type RouteBuilderStop = {
  orderId: string;
  /** The order reference, e.g. FDL-2026-004821. */
  reference: string;
  address: Address;
  /** 24-hour clock, e.g. "14:20". */
  eta: string;
};

export type RouteBuilderProps = {
  /** The run being organised, e.g. RUN-2026-08-28-03. */
  routeReference: string;
  /** The stops in their current order. */
  stops: RouteBuilderStop[];
  /** Called with the new order of order ids after every move. */
  onReorder?: (orderIds: string[]) => void;
  /** Called with the settled order when the planner saves. */
  onSave?: (orderIds: string[]) => void;
  headingLevel?: 2 | 3;
  className?: string;
};

/** Moves one item by one place, returning a new array. */
function moved<T>(items: T[], from: number, to: number): T[] {
  if (to < 0 || to >= items.length) return items;
  const next = items.slice();
  const [item] = next.splice(from, 1);
  next.splice(to, 0, item);
  return next;
}

/**
 * Puts a run's stops in order.
 *
 * Reordering is done with "Move up" and "Move down" buttons, and no drag
 * interaction is offered at all. That is deliberate: WCAG 2.2 SC 2.5.7
 * (Dragging Movements) is satisfied by construction rather than by bolting a
 * keyboard alternative onto a drag handle, which is the arrangement that
 * tends to rot. It also means the whole screen works by tap, by keyboard and
 * by switch without a second code path.
 */
export function RouteBuilder({
  routeReference,
  stops,
  onReorder,
  onSave,
  headingLevel = 2,
  className,
}: RouteBuilderProps) {
  const { copy } = useFidelity();
  const baseId = useId();
  const [order, setOrder] = useState(stops);
  const [source, setSource] = useState(stops);
  const [announcement, setAnnouncement] = useState('');

  /** Every move button has a stable id so focus can be put back on one. */
  const controlId = (orderId: string, which: 'up' | 'down') =>
    `${baseId}-${orderId}-${which}`;

  const pendingFocus = useRef<string | null>(null);

  // Moving a stop to either end disables the very button that was pressed, and
  // a disabled control cannot hold focus, so without this the keyboard is
  // dropped on `body` mid-task. After every reorder focus is put back on a
  // real control belonging to the stop that just moved.
  useLayoutEffect(() => {
    const id = pendingFocus.current;
    if (!id) return;
    pendingFocus.current = null;
    document.getElementById(id)?.focus();
  });

  // A fresh set of stops replaces whatever was being organised, rather than
  // leaving the previous run's order stranded on screen.
  if (source !== stops) {
    setSource(stops);
    setOrder(stops);
  }

  const move = (from: number, to: number) => {
    const next = moved(order, from, to);
    if (next === order) return;

    const goingUp = to < from;
    // At the top there is no Move up left to press, and at the bottom no Move
    // down; in both cases the sibling on the same stop takes the focus.
    const stranded = goingUp ? to === 0 : to === next.length - 1;
    const which: 'up' | 'down' = stranded ? (goingUp ? 'down' : 'up') : goingUp ? 'up' : 'down';
    pendingFocus.current = controlId(next[to].orderId, which);

    setOrder(next);
    setAnnouncement(
      `${next[to].reference} moved to stop ${to + 1} of ${next.length}.`,
    );
    onReorder?.(next.map(stop => stop.orderId));
  };

  if (order.length === 0) {
    return (
      <section className={[styles.builder, className].filter(Boolean).join(' ')}>
        <Heading level={headingLevel} size="xl">
          {`Stop order for ${routeReference}`}
        </Heading>
        <EmptyState
          icon="route"
          title="No stops on this run yet"
          description="Assign some orders to this run and they will appear here, ready to be put in order."
        />
      </section>
    );
  }

  return (
    <section className={[styles.builder, className].filter(Boolean).join(' ')}>
      <Heading level={headingLevel} size="xl">
        {`Stop order for ${routeReference}`}
      </Heading>

      <Text as="p" size="sm" tone="muted">
        Put the stops in order with the Move up and Move down buttons. Nothing on
        this screen has to be dragged.
      </Text>

      <Annotation block>
        Ordering is by button only. No drag interaction exists here, so WCAG 2.2
        SC 2.5.7 is met by construction rather than by a fallback.
      </Annotation>

      <ol className={styles.list}>
        {order.map((stop, index) => (
          <li key={stop.orderId} className={styles.stop}>
            <span className={styles.sequence} aria-hidden="true">
              {index + 1}
            </span>

            <span className={styles.detail}>
              <Text as="span" weight="medium">
                {`Stop ${index + 1}: ${copy(stop.address.line1)}`}
              </Text>
              <Text as="span" size="sm" tone="muted" mono>
                {`${stop.address.town} ${stop.address.postcode}, ${stop.reference}`}
              </Text>
              <Text as="span" size="sm" tone="muted">
                {`Due ${stop.eta}`}
              </Text>
            </span>

            <span className={styles.controls}>
              <Button
                id={controlId(stop.orderId, 'up')}
                variant="secondary"
                icon="arrow-left"
                className={styles.up}
                disabled={index === 0}
                aria-disabled={index === 0 || undefined}
                onClick={() => move(index, index - 1)}
              >
                Move up
                <VisuallyHidden>{`: ${stop.reference}`}</VisuallyHidden>
              </Button>
              <Button
                id={controlId(stop.orderId, 'down')}
                variant="secondary"
                icon="arrow-left"
                className={styles.down}
                disabled={index === order.length - 1}
                aria-disabled={index === order.length - 1 || undefined}
                onClick={() => move(index, index + 1)}
              >
                Move down
                <VisuallyHidden>{`: ${stop.reference}`}</VisuallyHidden>
              </Button>
            </span>
          </li>
        ))}
      </ol>

      <VisuallyHidden as="div">
        <span role="status">{announcement}</span>
      </VisuallyHidden>

      {onSave ? (
        <div className={styles.actions}>
          <Button icon="tick" onClick={() => onSave(order.map(stop => stop.orderId))}>
            Save the stop order
          </Button>
        </div>
      ) : null}
    </section>
  );
}
