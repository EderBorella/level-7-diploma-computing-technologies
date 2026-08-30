import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { act, useEffect } from 'react';
import { createRoot } from 'react-dom/client';
import type { Root } from 'react-dom/client';
import { StoreProvider, useStore } from './storeContext';
import { MAX_AGE_MS, STORAGE_KEY, save } from './persistence';
import { buildSeed } from '../data/seed';
import type { StoreState } from '../types/domain';
import type { Action } from './reducer';

(globalThis as unknown as { IS_REACT_ACT_ENVIRONMENT: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

type Envelope = { savedAt: number; state: StoreState };

function storedEnvelope(): Envelope | null {
  const raw = localStorage.getItem(STORAGE_KEY);
  return raw ? (JSON.parse(raw) as Envelope) : null;
}

/** Captures the live store so a test can read it and dispatch into it. */
let captured: { state: StoreState; dispatch: (action: Action) => void } | null = null;

function Probe({ onMount }: { onMount?: () => void }) {
  const store = useStore();
  captured = store;
  useEffect(() => {
    onMount?.();
  }, [onMount]);
  return null;
}

let container: HTMLDivElement;
let root: Root;

async function mount() {
  container = document.createElement('div');
  document.body.appendChild(container);
  root = createRoot(container);
  await act(async () => {
    root.render(
      <StoreProvider>
        <Probe />
      </StoreProvider>,
    );
  });
}

describe('StoreProvider', () => {
  beforeEach(() => {
    localStorage.clear();
    captured = null;
  });

  afterEach(async () => {
    await act(async () => root.unmount());
    container.remove();
  });

  it('falls back to the seed when nothing is stored', async () => {
    await mount();
    expect(captured!.state.orders).toHaveLength(buildSeed().orders.length);
  });

  it('restores a stored session rather than reseeding', async () => {
    const stored = buildSeed();
    stored.motion = 'in-motion';
    save(stored, Date.now());

    await mount();
    expect(captured!.state.motion).toBe('in-motion');
  });

  it('does not restamp the stored copy just because the app was opened', async () => {
    // Saved almost a full day ago. Mounting must not push the expiry out, or the
    // demo data would never age away for a returning visitor.
    const savedAt = Date.now() - MAX_AGE_MS + 60_000;
    save(buildSeed(), savedAt);

    await mount();

    expect(storedEnvelope()!.savedAt).toBe(savedAt);
  });

  it('writes nothing at all on mount when the store was empty', async () => {
    await mount();
    expect(localStorage.getItem(STORAGE_KEY)).toBeNull();
  });

  it('writes through on a genuine dispatch, and only then', async () => {
    const savedAt = Date.now() - MAX_AGE_MS + 60_000;
    save(buildSeed(), savedAt);
    await mount();

    await act(async () => {
      captured!.dispatch({ type: 'set-motion', motion: 'in-motion' });
    });

    const envelope = storedEnvelope()!;
    expect(envelope.state.motion).toBe('in-motion');
    expect(envelope.savedAt).toBeGreaterThan(savedAt);
  });

  it('discards a stored session that has aged past the window', async () => {
    const stale = buildSeed();
    stale.motion = 'in-motion';
    save(stale, Date.now() - MAX_AGE_MS - 1);

    await mount();

    // Reseeded, not restored.
    expect(captured!.state.motion).toBe('stationary');
    expect(localStorage.getItem(STORAGE_KEY)).toBeNull();
  });
});
