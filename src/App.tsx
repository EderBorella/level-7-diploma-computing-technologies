import { useState } from 'react';
import { RouterProvider } from 'react-router-dom';
import { FidelityProvider } from './fidelity/fidelityContext';
import { MotionProvider } from './motion/motionContext';
import { useStore } from './store/storeContext';
import { router } from './routes/router';
import type { Fidelity } from './tokens/tokens';

/**
 * Reads the fidelity the prototype should be shown at. `?fidelity=wireframe`
 * on any address opens the greyscale, annotated rendering; anything else gets
 * the full styling.
 */
function initialFidelity(): Fidelity {
  if (typeof window === 'undefined') return 'prototype';
  return new URLSearchParams(window.location.search).get('fidelity') === 'wireframe'
    ? 'wireframe'
    : 'prototype';
}

/**
 * The application above the router: the fidelity the screens are drawn at,
 * and the vehicle state the driver screens obey. Both are read from outside
 * the route tree so that every screen sees the same answer.
 *
 * `StoreProvider` sits above this, in `main.tsx`.
 */
export default function App() {
  const { state } = useStore();
  const [fidelity] = useState<Fidelity>(initialFidelity);

  return (
    <FidelityProvider fidelity={fidelity}>
      <MotionProvider state={state.motion}>
        <RouterProvider router={router} />
      </MotionProvider>
    </FidelityProvider>
  );
}
