import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useStore } from '../store/storeContext';
import type { Role } from '../types/domain';
import { roleLandingPath } from './roleRoutes';

export type RequireSessionProps = {
  /**
   * The role this branch of the route table belongs to. Leave it unset for a
   * route that any signed-in user may open.
   */
  role?: Role;
};

/**
 * Guards everything behind the login screen, and guards each role's screens
 * against the other roles (SR-18).
 *
 * With nobody signed in, a role-scoped address sends you to `/login` rather
 * than to an empty shell. The address you asked for is carried along in
 * location state, so a later change can return you to it once you have
 * signed in.
 *
 * Somebody signed in as the wrong role is a different case: they are a
 * legitimate user who has simply asked for a screen that is not theirs, so
 * they are put on their own landing screen instead of being thrown back out
 * to the login form. A stale session pointing at a user the store no longer
 * holds counts as nobody signed in.
 */
export function RequireSession({ role }: RequireSessionProps) {
  const { state } = useStore();
  const location = useLocation();

  const user = state.session
    ? state.users.find(candidate => candidate.id === state.session?.userId)
    : undefined;

  if (!user) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }

  if (role && user.role !== role) {
    return <Navigate to={roleLandingPath[user.role]} replace />;
  }

  return <Outlet />;
}
