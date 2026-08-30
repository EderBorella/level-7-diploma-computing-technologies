import { Heading, Link, Text } from '../../atoms';
import { ROLE_LABELS, ROLE_ORDER } from '../../organisms';
import { roleLandingPath } from '../../../routes/roleRoutes';
import styles from './NotFound.module.css';

/**
 * What a mistyped or stale address gets. A blank screen would look like a
 * fault, so this says what happened and offers a way onward to every part of
 * the prototype rather than only back to the login screen.
 */
export function NotFound() {
  return (
    <section className={styles.page}>
      <Heading level={1}>Page not found</Heading>
      <Text as="p" tone="muted">
        That address is not part of this prototype. It may have been mistyped, or it
        may be a screen that has not been built yet.
      </Text>

      <Heading level={2} size="lg">
        Somewhere to go instead
      </Heading>
      <ul className={styles.list}>
        {ROLE_ORDER.map(role => (
          <li key={role}>
            <Link to={roleLandingPath[role]} standalone trailingIcon="chevron-right">
              {ROLE_LABELS[role]}
            </Link>
          </li>
        ))}
        <li>
          <Link to="/login" standalone trailingIcon="chevron-right">
            Sign in again
          </Link>
        </li>
      </ul>
    </section>
  );
}
