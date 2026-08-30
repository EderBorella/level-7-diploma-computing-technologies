import type { ReactNode } from 'react';
import { Icon, Text } from '../../atoms';
import styles from './AuthTemplate.module.css';

export type AuthTemplateProps = {
  /** The operator's name, shown above the card. */
  productName?: string;
  /** One line saying what this is, so nobody mistakes it for the live system. */
  strapline?: string;
  children: ReactNode;
};

/**
 * The frame for the way in. There is no navigation to offer yet and no
 * identity to show, so the screen is one centred card and nothing else.
 *
 * The skip link is still the first thing in the document. It has almost
 * nothing to skip here, but a keyboard user who has learnt that the first Tab
 * gets them past the furniture should not find that rule broken on the very
 * first screen.
 */
export function AuthTemplate({
  productName = 'Fast Delivery and Logistics',
  strapline = 'Information management prototype',
  children,
}: AuthTemplateProps) {
  return (
    <div className={styles.page}>
      <a className="skip-link" href="#main">
        Skip to main content
      </a>

      <div className={styles.brand}>
        <Icon name="van" size="lg" />
        <Text as="span" size="lg" weight="bold" className={styles.product}>
          {productName}
        </Text>
      </div>

      <main id="main" tabIndex={-1} className={styles.main}>
        <div className={styles.card}>{children}</div>
        <Text as="p" size="sm" tone="muted" className={styles.strapline}>
          {strapline}
        </Text>
      </main>
    </div>
  );
}
