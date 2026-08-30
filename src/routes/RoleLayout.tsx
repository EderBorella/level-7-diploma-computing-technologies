import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import type { SelectOption } from '../components/atoms';
import { ROLE_LABELS } from '../components/organisms';
import type { RoleNavEntry } from '../components/organisms';
import { AppShell } from '../components/templates';
import { useStore } from '../store/storeContext';
import type { Role } from '../types/domain';
import { activeNavPath, roleLandingPath, roleRoutes } from './roleRoutes';

export type RoleLayoutProps = {
  /** Whose navigation this branch of the route table shows. */
  role: Role;
};

/**
 * Puts the desk-based screens for one role inside `AppShell`, and wires the
 * three controls the walkthrough needs: switch identity, reset the demo data,
 * sign out. Pages render into the outlet and never have to think about the
 * frame around them.
 */
export function RoleLayout({ role }: RoleLayoutProps) {
  const { state, dispatch } = useStore();
  const navigate = useNavigate();
  const { pathname } = useLocation();

  const user = state.users.find(candidate => candidate.id === state.session?.userId);

  const identities: SelectOption[] = state.users
    .filter(candidate => candidate.isDemoLogin)
    .map(candidate => ({
      value: candidate.id,
      label: `${ROLE_LABELS[candidate.role]}, ${candidate.name}`,
    }));

  const entries: RoleNavEntry[] = roleRoutes[role].map(item => ({
    to: item.clickPath,
    label: item.label,
    icon: item.icon,
  }));

  const switchIdentity = (userId: string) => {
    const next = state.users.find(candidate => candidate.id === userId);
    if (!next) return;
    dispatch({ type: 'switch-role', userId });
    navigate(roleLandingPath[next.role]);
  };

  const reset = () => {
    dispatch({ type: 'reset' });
    navigate('/login');
  };

  const signOut = () => {
    dispatch({ type: 'logout' });
    navigate('/login');
  };

  return (
    <AppShell
      navEntries={entries}
      currentPath={activeNavPath(roleRoutes[role], pathname)}
      userName={user?.name}
      roleLabel={user ? ROLE_LABELS[user.role] : undefined}
      identities={identities}
      currentUserId={user?.id}
      onSwitchIdentity={switchIdentity}
      onReset={reset}
      onSignOut={signOut}
    >
      <Outlet />
    </AppShell>
  );
}
