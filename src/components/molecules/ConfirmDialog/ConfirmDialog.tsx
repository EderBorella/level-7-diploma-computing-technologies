import { useCallback, useEffect, useId, useRef, type KeyboardEvent, type ReactNode } from 'react';
import { Button, Heading, Text } from '../../atoms';
import styles from './ConfirmDialog.module.css';

const FOCUSABLE = [
  'a[href]',
  'button:not([disabled])',
  'input:not([disabled])',
  'select:not([disabled])',
  'textarea:not([disabled])',
  '[tabindex]:not([tabindex="-1"])',
].join(', ');

export type ConfirmDialogProps = {
  /** Nothing is rendered while this is false. */
  open: boolean;
  /** Names the dialog. Phrase it as the question being asked. */
  title: string;
  /** What happens if the reader goes ahead. */
  description?: string;
  /** Extra content between the description and the buttons. */
  children?: ReactNode;
  /** Wording on the confirming button. Say what it does, not "OK". */
  confirmLabel?: string;
  /** Wording on the way out. */
  cancelLabel?: string;
  /** `danger` for anything that loses work or cannot be undone. */
  tone?: 'default' | 'danger';
  onConfirm: () => void;
  /** Called by the cancel button, by Escape, and by clicking the backdrop. */
  onCancel: () => void;
  className?: string;
};

/**
 * A question that has to be answered before anything else happens. Focus moves
 * into the dialog when it opens, stays inside while it is open, and goes back
 * to whatever opened it when it closes, so nobody is left tabbing around a
 * page they cannot see.
 */
export function ConfirmDialog({
  open,
  title,
  description,
  children,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  tone = 'default',
  onConfirm,
  onCancel,
  className,
}: ConfirmDialogProps) {
  const baseId = useId();
  const titleId = `${baseId}-title`;
  const descriptionId = description ? `${baseId}-description` : undefined;
  const dialogRef = useRef<HTMLDivElement>(null);
  const openerRef = useRef<HTMLElement | null>(null);

  /* Remember where focus came from, move it in, and put it back afterwards. */
  useEffect(() => {
    if (!open) return;
    openerRef.current = document.activeElement as HTMLElement | null;
    dialogRef.current?.focus();

    return () => {
      openerRef.current?.focus?.();
    };
  }, [open]);

  const onKeyDown = useCallback(
    (event: KeyboardEvent<HTMLDivElement>) => {
      if (event.key === 'Escape') {
        event.stopPropagation();
        onCancel();
        return;
      }
      if (event.key !== 'Tab') return;

      const focusable = Array.from(
        dialogRef.current?.querySelectorAll<HTMLElement>(FOCUSABLE) ?? []
      );
      if (focusable.length === 0) return;

      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      const activeElement = document.activeElement;

      if (event.shiftKey && (activeElement === first || activeElement === dialogRef.current)) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    },
    [onCancel]
  );

  if (!open) return null;

  return (
    <div className={styles.backdrop}>
      {/*
        The backdrop is a convenience for mouse users only. Escape and the
        Cancel button do the same job for everyone else.
      */}
      <div className={styles.scrim} onClick={onCancel} aria-hidden="true" />
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={descriptionId}
        className={[styles.dialog, tone === 'danger' ? styles.danger : undefined, className]
          .filter(Boolean)
          .join(' ')}
        onKeyDown={onKeyDown}
        tabIndex={-1}
      >
        <Heading level={2} size="xl" id={titleId}>
          {title}
        </Heading>
        {description ? (
          <Text id={descriptionId} className={styles.description}>
            {description}
          </Text>
        ) : null}
        {children}
        <div className={styles.actions}>
          <Button variant={tone === 'danger' ? 'danger' : 'primary'} onClick={onConfirm}>
            {confirmLabel}
          </Button>
          <Button variant="secondary" onClick={onCancel}>
            {cancelLabel}
          </Button>
        </div>
      </div>
    </div>
  );
}
