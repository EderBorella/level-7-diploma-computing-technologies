import { createContext, useContext, useEffect, type ReactNode } from 'react';
import type { Fidelity } from '../tokens/tokens';
import { loremFor } from './lorem';

type FidelityValue = {
  fidelity: Fidelity;
  isWireframe: boolean;
  /** Real copy in prototype mode; deterministic placeholder text in wireframe mode. */
  copy: (real: string) => string;
};

const FidelityContext = createContext<FidelityValue>({
  fidelity: 'prototype',
  isWireframe: false,
  copy: real => real,
});

export function FidelityProvider(
  { fidelity, children }: { fidelity: Fidelity; children: ReactNode }
) {
  useEffect(() => {
    document.documentElement.dataset.fidelity = fidelity;
  }, [fidelity]);

  const value: FidelityValue = {
    fidelity,
    isWireframe: fidelity === 'wireframe',
    copy: real => (fidelity === 'wireframe' ? loremFor(real) : real),
  };

  return <FidelityContext.Provider value={value}>{children}</FidelityContext.Provider>;
}

export const useFidelity = () => useContext(FidelityContext);
