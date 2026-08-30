import { useEffect, useId, useRef, useState } from 'react';
import { Button, Heading, Icon, Text } from '../../atoms';
import type { SelectOption } from '../../atoms';
import styles from './DemoControls.module.css';

export type DemoControlsProps = {
  /** One demo identity per role. The value of each option is the user id. */
  identities?: SelectOption[];
  currentUserId?: string;
  onSwitchIdentity?: (userId: string) => void;
  /** Puts the demo data back to how it started. */
  onReset?: () => void;
  onSignOut?: () => void;
};

/**
 * The walkthrough's own controls, kept out of the product.
 *
 * Switching role is something a demonstration needs and a delivered system
 * never would: in the real thing you are one person with one role. Sitting in
 * the header it both implied a feature that does not exist and, being a full
 * select with a label, pushed the banner to two lines on narrow screens.
 *
 * It is now a fixed tab against the edge of the viewport, which stays put
 * however far the page is scrolled, opening a panel with the identities, the
 * reset and the sign out. The whole thing is warm against a product palette
 * of cool blues and greys, and says outright that it is not part of the
 * system, so nobody watching mistakes it for one.
 *
 * A disclosure, not a modal: it does not trap focus or block the page behind
 * it, because it is a shortcut rather than a task. Escape closes it and hands
 * focus back to the tab that opened it.
 *
 * The tab stays mounted while the panel is open, with the panel drawn over it.
 * Swapping one for the other detached the ref, so there was nothing left to
 * hand focus back to on close, and the keyboard was dropped to the body instead.
 */
export function DemoControls({
  identities = [],
  currentUserId,
  onSwitchIdentity,
  onReset,
  onSignOut,
}: DemoControlsProps) {
  const [open, setOpen] = useState(false);
  const panelId = useId();
  const launcherRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  const close = () => {
    setOpen(false);
    launcherRef.current?.focus();
  };

  // Escape closes it from anywhere inside, the way any disclosure should.
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false);
        launcherRef.current?.focus();
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [open]);

  // Opening moves focus into the panel, so the keyboard does not have to
  // travel the whole document to reach what the tab just revealed.
  useEffect(() => {
    if (!open) return;
    panelRef.current?.querySelector<HTMLElement>('button, [href]')?.focus();
  }, [open]);

  return (
    <>
      <button
        ref={launcherRef}
        type="button"
        className={styles.launcher}
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen(value => !value)}
      >
        <Icon name="users" size="sm" />
        <span className={styles.launcherLabel}>Demo</span>
      </button>

      {open ? (
      <div
        ref={panelRef}
        id={panelId}
        className={styles.panel}
        role="group"
        aria-label="Prototype demonstration controls"
      >
        <Heading level={2} size="lg" className={styles.heading}>
          Demonstration controls
        </Heading>

        <Text as="p" size="sm" className={styles.disclaimer}>
          Not part of the product. These controls exist only so this prototype can be walked
          through as each role.
        </Text>

        {identities.length > 0 ? (
          <fieldset className={styles.group}>
            <legend className={styles.legend}>Look around as</legend>
            {identities.map(identity => {
              const isCurrent = identity.value === currentUserId;
              return (
                <button
                  key={identity.value}
                  type="button"
                  className={styles.identity}
                  aria-current={isCurrent}
                  onClick={() => {
                    onSwitchIdentity?.(identity.value);
                    setOpen(false);
                  }}
                >
                  <span>{identity.label}</span>
                  {isCurrent ? <Icon name="tick" size="sm" /> : null}
                </button>
              );
            })}
          </fieldset>
        ) : null}

        <div className={styles.footer}>
          {onReset ? (
            <Button variant="secondary" icon="clock" onClick={onReset}>
              Reset demo data
            </Button>
          ) : null}
          {onSignOut ? (
            <Button variant="secondary" icon="user" onClick={onSignOut}>
              Sign out
            </Button>
          ) : null}
          <Button variant="quiet" icon="cross" onClick={close}>
            Close
          </Button>
        </div>
      </div>
      ) : null}
    </>
  );
}
