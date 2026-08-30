import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Annotation, Heading, Text } from '../../../atoms';
import type { IconName } from '../../../atoms';
import { PhotoCapture, PresetGrid } from '../../../molecules';
import type { DriverAction } from '../../../templates';
import { exceptionPresetsFor } from '../../../../data/reference';
import { useStore } from '../../../../store/storeContext';
import type { DeliveryException, ExceptionReason } from '../../../../types/domain';
import {
  addressLines,
  CAPTURED_AT,
  StopNotFound,
  useDriverActions,
  useResolvedStop,
} from '../driverPage';
import styles from './ReportException.module.css';

/** A glyph for each reason, always shown beside its words, never instead of them. */
const REASON_ICONS: Record<string, IconName> = {
  'recipient-absent': 'user',
  'access-blocked': 'warning',
  'parcel-damaged': 'parcel',
  'address-wrong': 'pin',
  refused: 'cross',
  'vehicle-issue': 'van',
};

/**
 * Why a delivery could not be completed, recorded in one tap.
 *
 * The reasons come from the shared list, so the driver, the office
 * and the management exception queue all use the same words. The driver is
 * offered every one of them, because the driver is the only person at the
 * door and able to see all of them; the customer's screen is narrowed to what
 * a customer can report. There is no
 * free-text note and there is not meant to be: a driver standing at a locked
 * gate in the rain cannot type, and a preset that the reporting can count is
 * worth more than a sentence nobody reads. A photograph may be attached, and
 * that too is a single tap.
 *
 * Traces UR-17 (the driver reports a problem) and SR-16.
 */
export function ReportException() {
  const { state, dispatch } = useStore();
  const navigate = useNavigate();
  const { orderId, route, order, stop } = useResolvedStop();

  const [reason, setReason] = useState<ExceptionReason | undefined>();
  const [photo, setPhoto] = useState(false);

  const id = order?.id;
  const routeId = route?.id;
  const exceptionCount = state.exceptions.length;

  const actions = useMemo<DriverAction[]>(
    () => [
      {
        label: 'Save the problem',
        icon: 'warning',
        variant: 'primary',
        disabled: !id || !reason,
        onClick: () => {
          if (!id || !reason) return;
          const exception: DeliveryException = {
            id: `exc-${id}-${exceptionCount + 1}`,
            orderId: id,
            reason,
            raisedBy: 'driver',
            raisedAt: CAPTURED_AT,
            note: photo ? 'Photograph attached at the door.' : undefined,
            resolved: false,
          };
          dispatch({ type: 'raise-exception', exception });
          dispatch({ type: 'set-order-status', orderId: id, status: 'failed' });
          // The attempt has been made, so the stop comes off the run sheet
          // and the driver moves on rather than circling back to it.
          if (routeId) dispatch({ type: 'complete-stop', routeId, orderId: id });
          navigate('/driver');
        },
      },
      {
        label: 'Back to the stop',
        icon: 'arrow-left',
        disabled: !id,
        onClick: () => id && navigate(`/driver/stop/${id}`),
      },
    ],
    [id, routeId, reason, photo, exceptionCount, dispatch, navigate],
  );

  useDriverActions(actions);

  if (!order) {
    return <StopNotFound orderId={orderId} />;
  }

  const lines = addressLines(order);
  const presets = exceptionPresetsFor('driver');
  const chosen = presets.find(preset => preset.reason === reason);

  return (
    <section className={styles.exception}>
      <Heading level={1} size="xl">
        Report a problem
      </Heading>

      <Annotation block>
        Presets, no free text. The reason is the thing the office and the
        management exception queue count, so it has to be one of a known set.
      </Annotation>

      <div className={styles.summary}>
        <Text as="p" weight="bold">
          {stop ? `Stop ${stop.sequence}: ${lines[0]}` : lines[0]}
        </Text>
        <Text as="p" size="sm" tone="muted" mono>
          {`${order.reference}, ${order.delivery.town} ${order.delivery.postcode}`}
        </Text>
      </div>

      <PresetGrid
        label="What went wrong?"
        columns={2}
        value={reason}
        onSelect={setReason}
        options={presets.map(preset => ({
          value: preset.reason as ExceptionReason,
          label: preset.label,
          description: preset.hint,
          icon: REASON_ICONS[preset.reason] ?? 'warning',
        }))}
      />

      <PhotoCapture
        label="Photograph of the problem"
        hint="Show the gate, the barrier or the damage, so the office can see what you saw."
        onChange={setPhoto}
      />

      <div className={styles.state} role="status">
        <Text as="p" size="sm" tone="muted">
          {chosen
            ? `Reason chosen: ${chosen.label}. ${photo ? 'Photograph attached.' : 'No photograph attached.'} Press "Save the problem" to send it to the office.`
            : `Choose one of the ${presets.length} reasons above. Nothing is sent until you save it.`}
        </Text>
      </div>
    </section>
  );
}
