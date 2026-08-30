import { useCallback, useMemo, useState } from 'react';
import { Outlet, useNavigate } from 'react-router-dom';
import { DriverShell } from '../components/templates';
import type { DriverAction } from '../components/templates';
import { ROLE_LABELS } from '../components/organisms';
import type { MotionNextStop } from '../components/organisms';
import type { SelectOption } from '../components/atoms';
import { roleLandingPath } from './roleRoutes';
import { useStore } from '../store/storeContext';
import type { DeliveryRoute, Order } from '../types/domain';

/**
 * What the driver screens get through `useOutletContext`. A page may replace
 * the bottom bar for the job it is doing, capturing proof of delivery, say -
 * by calling `setActions`, and hand back the default bar with `setActions(null)`.
 */
export type DriverShellContext = {
  route?: DeliveryRoute;
  nextOrder?: Order;
  setActions: (actions: DriverAction[] | null) => void;
};

/**
 * Puts the in-cab screens inside `DriverShell`. The run, the next stop and
 * the drops still outstanding are resolved here from the signed-in driver, so
 * the header and the in-motion summary stay right on every screen without
 * each page repeating the lookup.
 */
export function DriverLayout() {
  const { state, dispatch } = useStore();
  const navigate = useNavigate();
  const [override, setOverride] = useState<DriverAction[] | null>(null);

  const user = state.users.find(candidate => candidate.id === state.session?.userId);

  // The same walkthrough scaffolding the desk screens carry. Without it there
  // is no way out of the cab at all: no role switch, and no sign out.
  const identities: SelectOption[] = state.users
    .filter(candidate => candidate.isDemoLogin)
    .map(candidate => ({
      value: candidate.id,
      label: `${ROLE_LABELS[candidate.role]}, ${candidate.name}`,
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

  // The signed-in driver's run, falling back to the first run on the board so
  // a driver with nothing allocated to them still sees a real run rather than
  // an empty cab.
  const route =
    state.routes.find(candidate => candidate.driverId === user?.linkedId) ?? state.routes[0];

  const outstanding = route?.stops.filter(stop => !stop.completed) ?? [];
  const upcoming = [...outstanding].sort((a, b) => a.sequence - b.sequence)[0];
  const nextOrder = state.orders.find(order => order.id === upcoming?.orderId);

  const nextStop: MotionNextStop | undefined =
    nextOrder && upcoming
      ? { reference: nextOrder.reference, address: nextOrder.delivery, eta: upcoming.eta }
      : undefined;

  const toggleMotion = () => {
    dispatch({
      type: 'set-motion',
      motion: state.motion === 'in-motion' ? 'stationary' : 'in-motion',
    });
  };

  const defaultActions: DriverAction[] = [
    { label: 'Run sheet', icon: 'route', onClick: () => navigate('/driver') },
    {
      label: 'Next stop',
      icon: 'pin',
      variant: 'primary',
      disabled: !nextOrder,
      onClick: () => nextOrder && navigate(`/driver/stop/${nextOrder.id}`),
    },
    {
      label: 'Report a problem',
      icon: 'warning',
      disabled: !nextOrder,
      onClick: () => nextOrder && navigate(`/driver/exception/${nextOrder.id}`),
    },
  ];

  const setActions = useCallback((actions: DriverAction[] | null) => setOverride(actions), []);

  const context: DriverShellContext = useMemo(
    () => ({ route, nextOrder, setActions }),
    [route, nextOrder, setActions],
  );

  return (
    <DriverShell
      runReference={route?.reference ?? 'No run assigned'}
      runSummary={
        user
          ? `${user.name}, ${outstanding.length === 1 ? '1 drop' : `${outstanding.length} drops`} outstanding`
          : undefined
      }
      onToggleMotion={toggleMotion}
      nextStop={nextStop}
      dropsRemaining={outstanding.length}
      actions={override ?? defaultActions}
      identities={identities}
      currentUserId={user?.id}
      onSwitchIdentity={switchIdentity}
      onReset={reset}
      onSignOut={signOut}
    >
      <Outlet context={context} />
    </DriverShell>
  );
}
