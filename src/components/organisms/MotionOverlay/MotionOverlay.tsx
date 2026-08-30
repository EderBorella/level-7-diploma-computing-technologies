import { useId } from 'react';
import { Annotation, Button, Heading, Icon, Text } from '../../atoms';
import { DataPair } from '../../molecules';
import { useFidelity } from '../../../fidelity/fidelityContext';
import { useMotion } from '../../../motion/motionContext';
import type { Address } from '../../../types/domain';
import styles from './MotionOverlay.module.css';

export type MotionNextStop = {
  /** The order reference for the stop being driven to. */
  reference: string;
  address: Address;
  /** 24-hour clock, e.g. "14:20". */
  eta: string;
};

export type MotionOverlayProps = {
  /** Where the driver is heading. Omit only when the run is finished. */
  nextStop?: MotionNextStop;
  /** How many drops are still open on the run. */
  dropsRemaining: number;
  /** Shown beneath the call button so the number is legible if the call fails. */
  controlRoomNumber?: string;
  onCallControlRoom?: () => void;
  /**
   * The controls the driver view offers when stopped. They are still drawn,
   * so the driver can see the round is paused rather than broken, but every
   * one of them is disabled.
   */
  suspendedActions?: string[];
  className?: string;
};

/** What the driver screens offer when the vehicle is stationary. */
const DEFAULT_SUSPENDED = [
  'Mark as delivered',
  'Report a problem',
  'Capture proof of delivery',
  'Open the run sheet',
];

/**
 * The summary-only view shown while the vehicle is moving.
 *
 * This is a legal constraint, not a design choice. The Health and Safety
 * (Display Screen Equipment) Regulations 1992 do not permit a driver to work
 * a screen at the wheel, so while the vehicle is in motion the interface
 * shows the next stop, the arrival time and the drops left, and offers
 * exactly one working control, the call to the control room. Every other
 * action is rendered disabled and marked `aria-disabled`, so assistive
 * technology reports the same restriction the screen shows.
 *
 * It renders nothing at all while the vehicle is stationary.
 */
export function MotionOverlay({
  nextStop,
  dropsRemaining,
  controlRoomNumber = '0118 496 0999',
  onCallControlRoom,
  suspendedActions = DEFAULT_SUSPENDED,
  className,
}: MotionOverlayProps) {
  const { isMoving } = useMotion();
  const { copy } = useFidelity();
  const titleId = useId();

  if (!isMoving) return null;

  return (
    <section
      className={[styles.overlay, className].filter(Boolean).join(' ')}
      aria-labelledby={titleId}
    >
      <div className={styles.banner}>
        <Icon name="van" size="lg" />
        <Heading level={2} size="xl" id={titleId}>
          Vehicle in motion
        </Heading>
      </div>

      <div role="status" className={styles.notice}>
        <Text as="p" size="lg" weight="bold">
          Summary only while the vehicle is moving.
        </Text>
      </div>

      <Text as="p" size="sm" tone="muted" className={styles.reason}>
        Every control except the call to the control room is switched off until you
        stop, under the Health and Safety (Display Screen Equipment) Regulations 1992.
      </Text>

      <Annotation block>
        Driving state. Only the control room call stays live; everything else is
        drawn disabled so the round reads as paused rather than broken.
      </Annotation>

      <dl className={styles.facts}>
        {nextStop ? (
          <>
            <DataPair term="Next stop">{copy(nextStop.address.line1)}</DataPair>
            <DataPair term="Town and postcode" mono>
              {`${nextStop.address.town} ${nextStop.address.postcode}`}
            </DataPair>
            <DataPair term="Estimated arrival">{nextStop.eta}</DataPair>
            <DataPair term="Order reference" mono>
              {nextStop.reference}
            </DataPair>
          </>
        ) : (
          <DataPair term="Next stop">No further stops on this run.</DataPair>
        )}
        <DataPair term="Drops remaining">
          {dropsRemaining === 1 ? '1 drop' : `${dropsRemaining} drops`}
        </DataPair>
      </dl>

      <div className={styles.call}>
        <Button
          size="touch"
          variant="primary"
          icon="phone"
          fullWidth
          onClick={onCallControlRoom}
        >
          Call control room
        </Button>
        <Text as="span" size="sm" tone="muted">
          {`Control room: ${controlRoomNumber}`}
        </Text>
      </div>

      <ul className={styles.suspended} aria-label="Controls unavailable while moving">
        {suspendedActions.map(action => (
          <li key={action}>
            <Button size="touch" variant="secondary" fullWidth disabled aria-disabled="true">
              {action}
            </Button>
          </li>
        ))}
      </ul>
    </section>
  );
}
