import { useState } from 'react';
import { Annotation, Button, PlaceholderBox, Text } from '../../atoms';
import styles from './PhotoCapture.module.css';

export type PhotoCaptureProps = {
  /** Names the capture area, e.g. "Photograph of where it was left". */
  label: string;
  /** Says what the photograph should show. */
  hint?: string;
  /** Called when a photograph is taken or removed. */
  onChange?: (captured: boolean) => void;
  /** Start with a photograph already taken. */
  defaultCaptured?: boolean;
  className?: string;
};

/**
 * Doorstep photograph capture. Nothing here touches the camera, the
 * prototype never calls `getUserMedia`, but the affordance is the real one,
 * so the flow can be judged honestly. Taking a photograph yields the
 * placeholder image the prototype uses everywhere for imagery.
 */
export function PhotoCapture({
  label,
  hint = 'Show the parcel where you left it, with the door or gate in shot.',
  onChange,
  defaultCaptured = false,
  className,
}: PhotoCaptureProps) {
  const [captured, setCaptured] = useState(defaultCaptured);

  const update = (next: boolean) => {
    setCaptured(next);
    onChange?.(next);
  };

  return (
    <div className={[styles.capture, className].filter(Boolean).join(' ')}>
      <Text as="span" weight="medium">
        {label}
      </Text>
      <Text as="span" size="sm" tone="muted">
        {hint}
      </Text>

      <div className={styles.frame}>
        <PlaceholderBox
          size="lg"
          label={captured ? 'Photograph taken at the door' : 'No photograph yet'}
        />
      </div>

      <span className={styles.state} role="status">
        <Text as="span" size="sm" tone="muted">
          {captured ? 'Photograph attached to this delivery.' : 'No photograph attached.'}
        </Text>
      </span>

      <div className={styles.actions}>
        {captured ? (
          <>
            <Button size="touch" icon="camera" variant="secondary" onClick={() => update(true)}>
              Retake photograph
            </Button>
            <Button size="touch" icon="cross" variant="secondary" onClick={() => update(false)}>
              Remove photograph
            </Button>
          </>
        ) : (
          <Button size="touch" icon="camera" onClick={() => update(true)}>
            Take photograph
          </Button>
        )}
      </div>

      <Annotation block>
        Mocked for the prototype: no camera is opened and no image is stored. The button attaches
        the standard placeholder instead.
      </Annotation>
    </div>
  );
}
