import { createContext, useContext, useEffect, useMemo, useReducer, useRef } from 'react';
import type { Dispatch, ReactNode } from 'react';
import type { StoreState } from '../types/domain';
import { buildSeed } from '../data/seed';
import { load, save } from './persistence';
import { reducer } from './reducer';
import type { Action } from './reducer';

type StoreValue = { state: StoreState; dispatch: Dispatch<Action> };

const StoreContext = createContext<StoreValue | null>(null);

/** Picks up a recent demo session, otherwise starts from the deterministic seed. */
function initialise(): StoreState {
  return load() ?? buildSeed();
}

export function StoreProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, undefined, initialise);

  // Write through after every dispatch so a reload resumes where the walkthrough
  // left off. The stored copy expires a day after the demo data was created, so
  // mounting must not save: restamping on every visit would hold the entry open
  // forever. Comparing by reference also skips saves for a no-op dispatch, and
  // keeps this correct under the double mount that StrictMode performs.
  const lastSaved = useRef(state);
  useEffect(() => {
    if (lastSaved.current === state) return;
    lastSaved.current = state;
    save(state);
  }, [state]);

  const value = useMemo(() => ({ state, dispatch }), [state]);

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore(): StoreValue {
  const value = useContext(StoreContext);
  if (!value) {
    throw new Error('useStore must be used inside a StoreProvider.');
  }
  return value;
}
