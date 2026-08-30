import type { ReactNode } from 'react';
import type { SelectOption } from '../../atoms';
import { AppHeader, DemoControls, RoleNav } from '../../organisms';
import type { RoleNavEntry } from '../../organisms';
import styles from './AppShell.module.css';

export type AppShellProps = {
  /** The navigation for whichever role is signed in. */
  navEntries: RoleNavEntry[];
  /** The path currently open, so one entry is marked as the current page. */
  currentPath?: string;
  userName?: string;
  roleLabel?: string;
  identities?: SelectOption[];
  currentUserId?: string;
  onSwitchIdentity?: (userId: string) => void;
  onReset?: () => void;
  onSignOut?: () => void;
  children: ReactNode;
};

/**
 * The frame every desk-based screen sits in: skip link, banner, primary
 * navigation, content.
 *
 * The skip link is the first element in the document, before the banner, so
 * the first Tab on any screen offers to jump the furniture. The header is
 * sticky, which would ordinarily let it cover an element the keyboard has
 * just moved to; `scroll-padding-block-start` on the scroll container keeps
 * the browser from parking a focused element underneath it, which is what
 * WCAG 2.2 SC 2.4.11 Focus Not Obscured asks for.
 */
export function AppShell({
  navEntries,
  currentPath,
  userName,
  roleLabel,
  identities,
  currentUserId,
  onSwitchIdentity,
  onReset,
  onSignOut,
  children,
}: AppShellProps) {
  return (
    <div className={styles.shell}>
      <a className="skip-link" href="#main">
        Skip to main content
      </a>

      <AppHeader
        className={styles.header}
        userName={userName}
        roleLabel={roleLabel}
        onSignOut={onSignOut}
      />

      {/* Scaffolding, pinned to the viewport edge and out of the product. */}
      <DemoControls
        identities={identities}
        currentUserId={currentUserId}
        onSwitchIdentity={onSwitchIdentity}
        onReset={onReset}
        onSignOut={onSignOut}
      />

      <div className={styles.body}>
        {/* RoleNav renders the `nav` landmark itself, labelled "Primary". */}
        <RoleNav
          entries={navEntries}
          currentPath={currentPath}
          label="Primary"
          className={styles.nav}
        />

        <main id="main" tabIndex={-1} className={styles.main}>
          {children}
        </main>
      </div>
    </div>
  );
}
