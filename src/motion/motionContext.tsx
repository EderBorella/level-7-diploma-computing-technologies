import { createContext, useContext, type ReactNode } from 'react';

export type MotionState = 'stationary' | 'in-motion';

type MotionValue = { state: MotionState; isMoving: boolean };

const MotionContext = createContext<MotionValue>({
  state: 'stationary',
  isMoving: false,
});

export function MotionProvider(
  { state, children }: { state: MotionState; children: ReactNode }
) {
  return (
    <MotionContext.Provider value={{ state, isMoving: state === 'in-motion' }}>
      {children}
    </MotionContext.Provider>
  );
}

export const useMotion = () => useContext(MotionContext);
