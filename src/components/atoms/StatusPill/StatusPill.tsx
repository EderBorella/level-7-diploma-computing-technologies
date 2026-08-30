import type { OrderStatus } from '../../../types/domain';
import { Icon } from '../Icon/Icon';
import type { IconName } from '../Icon/icons';
import styles from './StatusPill.module.css';

type StatusPresentation = { label: string; icon: IconName; className: string };

/**
 * Each status gets its own word AND its own glyph, so the five states are
 * still distinguishable when colour is unavailable, greyscale printouts,
 * wireframe mode, or colour-blind readers.
 */
const presentation: Record<OrderStatus, StatusPresentation> = {
  booked: { label: 'Booked', icon: 'clock', className: styles.booked },
  collected: { label: 'Collected', icon: 'parcel', className: styles.collected },
  'in-transit': { label: 'In transit', icon: 'van', className: styles.inTransit },
  delivered: { label: 'Delivered', icon: 'tick', className: styles.delivered },
  failed: { label: 'Failed', icon: 'cross', className: styles.failed },
};

export type StatusPillProps = {
  status: OrderStatus;
  className?: string;
};

/** The order status, shown as a word plus a distinguishing glyph. */
export function StatusPill({ status, className }: StatusPillProps) {
  const { label, icon, className: toneClass } = presentation[status];
  const classes = [styles.pill, toneClass, className].filter(Boolean).join(' ');

  return (
    <span className={classes}>
      <Icon name={icon} size="sm" />
      <span>{label}</span>
    </span>
  );
}
