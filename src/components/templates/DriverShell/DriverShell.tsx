import type { ReactNode } from 'react';
import { Button, Heading, Icon, Text } from '../../atoms';
import type { ButtonVariant, IconName } from '../../atoms';
import { DemoControls, MotionOverlay } from '../../organisms';
import type { MotionNextStop } from '../../organisms';
import type { SelectOption } from '../../atoms';
import { useMotion } from '../../../motion/motionContext';
import styles from './DriverShell.module.css';

export type DriverAction = {
  label: string;
  icon?: IconName;
  variant?: ButtonVariant;
  disabled?: boolean;
  onClick?: () => void;
};

export type DriverShellProps = {
  /** The run the driver is on, e.g. RUN-2026-0812. Shown in the header. */
  runReference: string;
  /** A short line under the reference, the date, or the stop being worked. */
  runSummary?: string;
  onToggleMotion?: () => void;
  /** Where the vehicle is heading, for the in-motion summary. */
  nextStop?: MotionNextStop;
  /** Drops still open, for the in-motion summary. */
  dropsRemaining?: number;
  onCallControlRoom?: () => void;
  /** The bottom bar. Every button is touch-sized; there is room for three. */
  actions?: DriverAction[];
  /** Walkthrough scaffolding: the demo identities, one per role. */
  identities?: SelectOption[];
  currentUserId?: string;
  onSwitchIdentity?: (userId: string) => void;
  onReset?: () => void;
  onSignOut?: () => void;
  children: ReactNode;
};

/**
 * The frame for the in-cab screens, drawn for a 390px handset held in one
 * hand: a compact header, a single content column, and the actions pinned to
 * the bottom of the screen where a thumb reaches without regripping.
 *
 * While the vehicle is moving the content region is replaced by
 * `MotionOverlay` and the bottom bar is withdrawn, so the only live control
 * on the screen is the call to the control room. Every control the driver
 * could otherwise reach is drawn disabled inside the overlay rather than
 * removed, so a paused round reads as paused rather than broken.
 */
export function DriverShell({
  runReference,
  runSummary,
  onToggleMotion,
  nextStop,
  dropsRemaining = 0,
  onCallControlRoom,
  actions = [],
  identities,
  currentUserId,
  onSwitchIdentity,
  onReset,
  onSignOut,
  children,
}: DriverShellProps) {
  const { isMoving } = useMotion();

  return (
    <div className={styles.shell}>
      <a className="skip-link" href="#main">
        Skip to main content
      </a>

      <header className={styles.header}>
        <div className={styles.run}>
          <div className={styles.runLine}>
            <Icon name="route" size="md" />
            <Heading level={2} size="lg" className={styles.runRef}>
              {runReference}
            </Heading>
          </div>
          {runSummary ? (
            <Text as="span" size="sm" tone="muted">
              {runSummary}
            </Text>
          ) : null}
        </div>

        <Button
          size="touch"
          variant={isMoving ? 'danger' : 'secondary'}
          icon="van"
          aria-pressed={isMoving}
          onClick={onToggleMotion}
          className={styles.motionToggle}
        >
          {isMoving ? 'Vehicle moving' : 'Vehicle stopped'}
        </Button>
      </header>

      <main id="main" tabIndex={-1} className={styles.main}>
        {isMoving ? (
          <MotionOverlay
            nextStop={nextStop}
            dropsRemaining={dropsRemaining}
            onCallControlRoom={onCallControlRoom}
            suspendedActions={actions.length > 0 ? actions.map(a => a.label) : undefined}
          />
        ) : (
          children
        )}
      </main>

      {!isMoving && actions.length > 0 ? (
        <div className={styles.actionBar} role="group" aria-label="Actions for this screen">
          {actions.map(action => (
            <Button
              key={action.label}
              size="touch"
              variant={action.variant ?? 'secondary'}
              icon={action.icon}
              disabled={action.disabled}
              onClick={action.onClick}
              fullWidth
            >
              {action.label}
            </Button>
          ))}
        </div>
      ) : null}

      {/*
        * Withdrawn while the vehicle is moving, along with everything else.
        * It is demonstration scaffolding rather than product, but the motion
        * guarantee is that NO control is reachable in the cab except the
        * toggle and the call to the control room, and an exception for
        * convenience would be an exception in the wrong direction.
        */}
      {!isMoving ? (
        <DemoControls
          identities={identities}
          currentUserId={currentUserId}
          onSwitchIdentity={onSwitchIdentity}
          onReset={onReset}
          onSignOut={onSignOut}
        />
      ) : null}
    </div>
  );
}
