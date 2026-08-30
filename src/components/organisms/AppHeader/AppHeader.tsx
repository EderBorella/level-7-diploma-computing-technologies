import { Button, Heading, Icon, Text } from '../../atoms';
import styles from './AppHeader.module.css';

export type AppHeaderProps = {
  /** The operator's name. Shown once, at the top of every screen. */
  productName?: string;
  /** Who is signed in. */
  userName?: string;
  /** What they are signed in as, e.g. "Administrator". */
  roleLabel?: string;
  onSignOut?: () => void;
  className?: string;
};

/**
 * The banner at the top of every signed-in screen: who the operator is, who is
 * signed in, and the way out. It is a `header` element, so it is the banner
 * landmark without anyone having to say so.
 *
 * The walkthrough's own controls are deliberately not here. A role switcher is
 * something no delivered system would carry, and as a labelled select it also
 * pushed this banner onto a second line. It lives in `DemoControls` instead,
 * pinned to the edge of the viewport and coloured so it reads as scaffolding.
 */
export function AppHeader({
  productName = 'Fast Delivery and Logistics',
  userName,
  roleLabel,
  onSignOut,
  className,
}: AppHeaderProps) {
  return (
    <header className={[styles.header, className].filter(Boolean).join(' ')}>
      <div className={styles.brand}>
        <Icon name="van" size="lg" />
        <Heading level={2} size="lg" className={styles.product}>
          {productName}
        </Heading>
      </div>

      <div className={styles.identity}>
        {userName ? (
          <Text as="span" size="sm" className={styles.who}>
            {roleLabel ? `${userName}, ${roleLabel}` : userName}
          </Text>
        ) : null}
      </div>

      <div className={styles.actions}>
        {onSignOut ? (
          <Button variant="quiet" icon="user" onClick={onSignOut}>
            Sign out
          </Button>
        ) : null}
      </div>
    </header>
  );
}
