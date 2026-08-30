import type { ReactNode } from 'react';
import { Button, Heading, Icon, VisuallyHidden } from '../../atoms';
import type { IconName } from '../../atoms';
import styles from './Alert.module.css';

export type AlertTone = 'info' | 'success' | 'warning' | 'danger';

export type AlertProps = {
  /** Sets the wording of the hidden prefix, the glyph and the tint. */
  tone?: AlertTone;
  /** A short sentence saying what has happened. */
  title: string;
  /** Optional detail beneath the title. */
  children?: ReactNode;
  /** Optional action, usually a Button or a Link. */
  action?: ReactNode;
  /**
   * Interrupt the reader. Only for something that must be dealt with now -
   * everything else is announced politely when the reader gets to it.
   */
  urgent?: boolean;
  /** Shows a Dismiss button when given. */
  onDismiss?: () => void;
  /** Heading level for the title, so the alert fits the page outline. */
  headingLevel?: 2 | 3 | 4;
  className?: string;
};

const toneIcon: Record<AlertTone, IconName> = {
  info: 'alert',
  success: 'tick',
  warning: 'warning',
  danger: 'cross',
};

/**
 * The prefix is read out before the message, so the kind of news is clear
 * without relying on the tint or the glyph.
 */
const tonePrefix: Record<AlertTone, string> = {
  info: 'Information:',
  success: 'Success:',
  warning: 'Warning:',
  danger: 'Problem:',
};

/**
 * A message about something that has just happened. Informational notices use
 * `role="status"` and wait their turn; only genuinely urgent ones use
 * `role="alert"` and cut across whatever is being read.
 */
export function Alert({
  tone = 'info',
  title,
  children,
  action,
  urgent = false,
  onDismiss,
  headingLevel = 3,
  className,
}: AlertProps) {
  const classes = [styles.alert, styles[tone], className].filter(Boolean).join(' ');

  return (
    <div className={classes} role={urgent ? 'alert' : 'status'}>
      <Icon name={toneIcon[tone]} size="md" className={styles.icon} />
      <div className={styles.body}>
        <Heading level={headingLevel} size="lg" className={styles.title}>
          <VisuallyHidden>{`${tonePrefix[tone]} `}</VisuallyHidden>
          {title}
        </Heading>
        {children ? <div className={styles.detail}>{children}</div> : null}
        {action ? <div className={styles.action}>{action}</div> : null}
      </div>
      {onDismiss ? (
        <Button variant="quiet" icon="cross" onClick={onDismiss} className={styles.dismiss}>
          Dismiss
        </Button>
      ) : null}
    </div>
  );
}
