import { useEffect, useState, type ReactNode } from 'react';
import { Button, Heading, Text } from '../../atoms';
import type { HeadingLevel, IconName } from '../../atoms';
import { PhotoCapture, PresetGrid, SignaturePad } from '../../molecules';
import { RECIPIENT_PRESETS } from '../../../data/reference';
import type { ProofOfDelivery, RecipientKind } from '../../../types/domain';
import styles from './PodPanel.module.css';

/** A glyph for each preset, always shown beside its word, never instead of it. */
const RECIPIENT_ICONS: Record<string, IconName> = {
  resident: 'user',
  neighbour: 'users',
  reception: 'pin',
  'safe-place': 'parcel',
};

/**
 * Who took the parcel unless the driver says otherwise.
 *
 * The overwhelming majority of drops are handed to the resident, and having
 * it already chosen is what keeps a completed delivery within three taps of
 * the run sheet: stop, delivered, confirm. Gating Confirm on an explicit
 * choice instead would cost a fourth tap for the common case. The choice is
 * still shown, still changeable, and still announced as pressed.
 */
export const DEFAULT_RECIPIENT_KIND: RecipientKind = 'resident';

/** The proof as it stands before the driver touches anything. */
export function emptyPod(capturedAt: string): ProofOfDelivery {
  return { recipientKind: DEFAULT_RECIPIENT_KIND, photoPlaceholder: false, capturedAt };
}

/** The wording for a recipient preset, so screen and store use one vocabulary. */
export function recipientLabel(kind: RecipientKind): string {
  return RECIPIENT_PRESETS.find(preset => preset.kind === kind)?.label ?? kind;
}

export type PodPanelProps = {
  /** The order the proof belongs to. */
  reference: string;
  /**
   * Anything that belongs above the capture steps, the stop being worked,
   * a note about how the screen behaves. Rendered under the heading.
   */
  summary?: ReactNode;
  /**
   * Called whenever the proof being captured changes, so a caller that owns
   * the confirm control elsewhere (the driver shell's bottom bar) always
   * holds the current proof. Pass a stable callback; `setState` will do.
   */
  onChange?: (pod: ProofOfDelivery) => void;
  /**
   * Called with the proof once the driver confirms. Leave it out to put the
   * confirm control somewhere else and drive it from `onChange`.
   */
  onConfirm?: (pod: ProofOfDelivery) => void;
  onCancel?: () => void;
  /** The moment recorded on the proof. Fixed, so the demo never reads the clock. */
  capturedAt?: string;
  headingLevel?: HeadingLevel;
  className?: string;
};

/**
 * Proof of delivery, captured without a keyboard.
 *
 * This is the only place proof is captured: the driver's screen composes it
 * rather than repeating it. Who took the parcel is a set of preset buttons
 * rather than a name field, because a driver at a doorstep in the rain cannot
 * type, which is how UR-16 is met at the kerbside, and the
 * presets come from `RECIPIENT_PRESETS` so the office and the cab use the
 * same four words. The signature is optional by design: signing is a drag,
 * and WCAG 2.2 SC 2.5.7 does not permit an essential action to depend on one
 *, so confirming without a signature is an equal path, not a grudging
 * fallback. The photograph is mocked; no camera is opened.
 *
 * Nothing here is gated. A recipient is chosen from the start, so the proof
 * is complete the moment the screen opens and confirming never costs a tap
 * that only exists to satisfy the form.
 */
export function PodPanel({
  reference,
  summary,
  onChange,
  onConfirm,
  onCancel,
  capturedAt = '2026-08-28T14:20:00.000Z',
  headingLevel = 2,
  className,
}: PodPanelProps) {
  const [recipientKind, setRecipientKind] = useState<RecipientKind>(DEFAULT_RECIPIENT_KIND);
  const [signatureDataUrl, setSignatureDataUrl] = useState<string | undefined>();
  const [signatureSettled, setSignatureSettled] = useState(false);
  const [photo, setPhoto] = useState(false);

  // Reported by value rather than by object, so a caller holding the proof in
  // its own state is not woken on every render of this one.
  useEffect(() => {
    onChange?.({ recipientKind, signatureDataUrl, photoPlaceholder: photo, capturedAt });
  }, [recipientKind, signatureDataUrl, photo, capturedAt, onChange]);

  return (
    <section className={[styles.panel, className].filter(Boolean).join(' ')}>
      <Heading level={headingLevel} size="xl">
        Proof of delivery
      </Heading>
      <Text as="p" size="sm" tone="muted">
        {`${reference}. Nothing on this screen needs typing.`}
      </Text>

      {summary}

      <PresetGrid
        label="Who took the parcel?"
        columns={2}
        value={recipientKind}
        onSelect={setRecipientKind}
        options={RECIPIENT_PRESETS.map(preset => ({
          value: preset.kind as RecipientKind,
          label: preset.label,
          icon: RECIPIENT_ICONS[preset.kind] ?? 'user',
        }))}
      />

      <SignaturePad
        label="Signature of the person receiving"
        confirmLabel="Accept this signature"
        alternativeLabel="Carry on without a signature"
        onConfirm={value => {
          setSignatureDataUrl(value);
          setSignatureSettled(true);
        }}
      />

      <PhotoCapture label="Photograph of where it was left" onChange={setPhoto} />

      <div className={styles.state} role="status">
        <Text as="p" size="sm" tone="muted">
          {[
            `Recorded as taken by: ${recipientLabel(recipientKind)}.`,
            signatureSettled
              ? signatureDataUrl
                ? 'Signature captured.'
                : 'Recorded without a signature.'
              : 'Signature not settled yet.',
            photo ? 'Photograph attached.' : 'No photograph attached.',
          ].join(' ')}
        </Text>
      </div>

      {onConfirm || onCancel ? (
        <div className={styles.actions}>
          {onConfirm ? (
            <Button
              size="touch"
              icon="tick"
              fullWidth
              onClick={() =>
                onConfirm({
                  recipientKind,
                  signatureDataUrl,
                  photoPlaceholder: photo,
                  capturedAt,
                })
              }
            >
              Confirm delivery
            </Button>
          ) : null}
          {onCancel ? (
            <Button size="touch" variant="secondary" icon="arrow-left" fullWidth onClick={onCancel}>
              Cancel
            </Button>
          ) : null}
        </div>
      ) : null}
    </section>
  );
}
