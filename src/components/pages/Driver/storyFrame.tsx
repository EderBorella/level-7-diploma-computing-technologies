import { useEffect, type ReactNode } from 'react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import type { Decorator } from '@storybook/react-vite';
import { DriverLayout } from '../../../routes/DriverLayout';
import { MotionProvider, type MotionState } from '../../../motion/motionContext';
import { StoreProvider, useStore } from '../../../store/storeContext';

/**
 * The frame the four driver stories are shown in.
 *
 * A driver page is only ever rendered inside `DriverLayout`, which resolves
 * the run and owns the bottom action bar, so the stories mount the real
 * layout rather than a stand-in. The store is reset and signed in as the demo
 * driver on mount, so every story shows the same run every time.
 */

/** Signs in as the seeded demo driver, from a freshly reset store. */
function AsDemoDriver({ children }: { children: ReactNode }) {
  const { state, dispatch } = useStore();
  const driver = state.users.find(user => user.role === 'driver' && user.isDemoLogin);
  const driverId = driver?.id;

  // Reset first, so a story never inherits the deliveries a previous story
  // completed. The seed is deterministic, so `driverId` is stable and this
  // runs exactly once per mount.
  useEffect(() => {
    if (!driverId) return;
    dispatch({ type: 'reset' });
    dispatch({ type: 'login', userId: driverId });
  }, [driverId, dispatch]);

  return state.session ? <>{children}</> : null;
}

export type DriverStoryFrameOptions = {
  /** The route pattern, exactly as `router.tsx` declares it. */
  path: string;
  /** The address the story opens at, with any `:id` resolved. */
  at: string;
  /** Draw the screen as it appears with the vehicle moving. */
  motion?: MotionState;
};

/** A Storybook decorator that mounts a driver page in its real shell. */
export function driverStoryFrame({ path, at, motion = 'stationary' }: DriverStoryFrameOptions) {
  const decorator: Decorator = Story => (
    <MotionProvider state={motion}>
      <StoreProvider>
        <AsDemoDriver>
          <MemoryRouter initialEntries={[at]}>
            <Routes>
              <Route element={<DriverLayout />}>
                <Route path={path} element={<Story />} />
              </Route>
            </Routes>
          </MemoryRouter>
        </AsDemoDriver>
      </StoreProvider>
    </MotionProvider>
  );
  return decorator;
}

/** The demo driver's run, resolved once so the stories can quote real ids. */
export { demoRun } from './demoRun';
