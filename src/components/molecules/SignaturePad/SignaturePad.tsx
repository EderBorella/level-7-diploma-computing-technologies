import { useCallback, useId, useRef, useState, type PointerEvent } from 'react';
import { Button, Text } from '../../atoms';
import styles from './SignaturePad.module.css';

export type SignaturePadProps = {
  /** Names the signing area, e.g. "Signature of the person receiving". */
  label: string;
  /**
   * Called with the drawn signature, or with `undefined` when the delivery is
   * confirmed without one. An unset value is a valid proof of delivery.
   */
  onConfirm: (signatureDataUrl?: string) => void;
  /** Wording on the button that accepts a drawn signature. */
  confirmLabel?: string;
  /** Wording on the drag-free alternative. */
  alternativeLabel?: string;
  className?: string;
};

/**
 * Captures a signature by finger or stylus, and, just as importantly, offers
 * a plain button that records the delivery without one. WCAG 2.2 SC 2.5.7
 * says no essential action may depend on dragging, and signing is a drag, so
 * "Confirm without signature" is the equal path, not a fallback.
 */
export function SignaturePad({
  label,
  onConfirm,
  confirmLabel = 'Confirm signature',
  alternativeLabel = 'Confirm without signature',
  className,
}: SignaturePadProps) {
  const baseId = useId();
  const hintId = `${baseId}-hint`;
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const drawing = useRef(false);
  const [hasSignature, setHasSignature] = useState(false);

  const contextFor = (canvas: HTMLCanvasElement) => {
    const context = canvas.getContext('2d');
    if (!context) return null;
    context.lineWidth = 2;
    context.lineCap = 'round';
    context.lineJoin = 'round';
    context.strokeStyle = getComputedStyle(canvas).color;
    return context;
  };

  const positionOf = (canvas: HTMLCanvasElement, event: PointerEvent<HTMLCanvasElement>) => {
    const box = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - box.left) / box.width) * canvas.width,
      y: ((event.clientY - box.top) / box.height) * canvas.height,
    };
  };

  const start = (event: PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    const context = canvas && contextFor(canvas);
    if (!canvas || !context) return;
    canvas.setPointerCapture(event.pointerId);
    drawing.current = true;
    const { x, y } = positionOf(canvas, event);
    context.beginPath();
    context.moveTo(x, y);
  };

  const move = (event: PointerEvent<HTMLCanvasElement>) => {
    if (!drawing.current) return;
    const canvas = canvasRef.current;
    const context = canvas?.getContext('2d');
    if (!canvas || !context) return;
    const { x, y } = positionOf(canvas, event);
    context.lineTo(x, y);
    context.stroke();
    if (!hasSignature) setHasSignature(true);
  };

  const end = () => {
    drawing.current = false;
  };

  const clear = useCallback(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext('2d');
    if (!canvas || !context) return;
    context.clearRect(0, 0, canvas.width, canvas.height);
    setHasSignature(false);
  }, []);

  const confirmDrawn = () => {
    const canvas = canvasRef.current;
    onConfirm(canvas && hasSignature ? canvas.toDataURL('image/png') : undefined);
  };

  return (
    <div className={[styles.pad, className].filter(Boolean).join(' ')}>
      <Text as="span" weight="medium" id={`${baseId}-label`}>
        {label}
      </Text>
      <Text as="span" size="sm" tone="muted" id={hintId}>
        Sign in the box with a finger or a stylus, or confirm without a signature.
      </Text>

      <canvas
        ref={canvasRef}
        width={640}
        height={220}
        className={styles.canvas}
        role="img"
        aria-labelledby={`${baseId}-label`}
        aria-describedby={hintId}
        onPointerDown={start}
        onPointerMove={move}
        onPointerUp={end}
        onPointerCancel={end}
        onPointerLeave={end}
      />

      <span className={styles.state} role="status">
        <Text as="span" size="sm" tone="muted">
          {hasSignature ? 'Signature captured.' : 'Nothing signed yet.'}
        </Text>
      </span>

      <div className={styles.actions}>
        <Button size="touch" icon="tick" onClick={confirmDrawn} disabled={!hasSignature}>
          {confirmLabel}
        </Button>
        <Button size="touch" variant="secondary" icon="cross" onClick={clear}>
          Clear
        </Button>
        {/*
          The drag-free equal path required by WCAG 2.2 SC 2.5.7. It records a
          proof of delivery with no signature data at all.
        */}
        <Button size="touch" variant="secondary" onClick={() => onConfirm(undefined)}>
          {alternativeLabel}
        </Button>
      </div>
    </div>
  );
}
