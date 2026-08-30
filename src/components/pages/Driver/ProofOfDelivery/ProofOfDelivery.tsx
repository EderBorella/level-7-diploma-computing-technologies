import { useCallback, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Annotation, Text } from '../../../atoms';
import { PodPanel, emptyPod } from '../../../organisms';
import type { DriverAction } from '../../../templates';
import { useStore } from '../../../../store/storeContext';
import type { ProofOfDelivery as PodRecord } from '../../../../types/domain';
import {
  addressLines,
  CAPTURED_AT,
  StopNotFound,
  useDriverActions,
  useResolvedStop,
} from '../driverPage';
import styles from './ProofOfDelivery.module.css';

/**
 * Proof of delivery, captured at a doorstep with no keyboard anywhere.
 *
 * The capture itself is `PodPanel`, the one place in the codebase that knows
 * how proof is taken, so this screen only has to say which stop is being
 * settled and what happens when the driver confirms. `PodPanel` reports the
 * proof as it is captured; Confirm lives in the driver shell's bottom bar
 * with every other screen's primary action, within thumb reach and in the
 * same place each time.
 *
 * Confirming is never gated: a recipient is chosen from the start, so
 * completing a delivery is three taps from the run sheet, stop, delivered,
 * confirm, and not four.
 *
 * Traces UR-16 (proof of delivery) and SR-15.
 */
export function ProofOfDelivery() {
  const { dispatch } = useStore();
  const navigate = useNavigate();
  const { orderId, order, stop } = useResolvedStop();

  const [pod, setPod] = useState<PodRecord>(() => emptyPod(CAPTURED_AT));

  const id = order?.id;

  // Stable, so `PodPanel` reports a change rather than every render.
  const capture = useCallback((next: PodRecord) => setPod(next), []);

  const actions = useMemo<DriverAction[]>(
    () => [
      {
        label: 'Confirm delivery',
        icon: 'tick',
        variant: 'primary',
        disabled: !id,
        onClick: () => {
          if (!id) return;
          // `record-pod` settles the order and the stop together, so nothing
          // here has to remember to dispatch `complete-stop` alongside it.
          dispatch({ type: 'record-pod', orderId: id, pod });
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
    [id, pod, dispatch, navigate],
  );

  useDriverActions(actions);

  if (!order) {
    return <StopNotFound orderId={orderId} />;
  }

  const lines = addressLines(order);

  return (
    <div className={styles.pod}>
      <PodPanel
        headingLevel={1}
        reference={order.reference}
        capturedAt={CAPTURED_AT}
        onChange={capture}
        summary={
          <>
            <Annotation block>
              Nothing on this screen is typed. The recipient is chosen from presets, the
              signature is optional under WCAG 2.2 SC 2.5.7, and the photograph is mocked.
            </Annotation>
            <div className={styles.summary}>
              <Text as="p" weight="bold">
                {stop ? `Stop ${stop.sequence}: ${lines[0]}` : lines[0]}
              </Text>
              <Text as="p" size="sm" tone="muted" mono>
                {`${order.delivery.town} ${order.delivery.postcode}`}
              </Text>
            </div>
          </>
        }
      />
    </div>
  );
}
