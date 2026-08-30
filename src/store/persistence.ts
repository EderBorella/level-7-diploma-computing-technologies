import type { StoreState } from '../types/domain';

export const STORAGE_KEY = 'fdl.demo.v1';

/** Demo data self-clears after a day so a stale run never confuses a walkthrough. */
export const MAX_AGE_MS = 24 * 60 * 60 * 1000;

type Envelope = { savedAt: number; state: StoreState };

export function save(state: StoreState, now: number = Date.now()): void {
  try {
    const envelope: Envelope = { savedAt: now, state };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(envelope));
  } catch {
    // Storage unavailable or full. The app still works from the seed.
  }
}

export function load(now: number = Date.now()): StoreState | null {
  let raw: string | null;
  try {
    raw = localStorage.getItem(STORAGE_KEY);
  } catch {
    return null;
  }
  if (!raw) return null;

  try {
    const envelope = JSON.parse(raw) as Envelope;
    if (typeof envelope?.savedAt !== 'number' || !envelope.state) {
      clear();
      return null;
    }
    if (now - envelope.savedAt >= MAX_AGE_MS) {
      clear();
      return null;
    }
    return envelope.state;
  } catch {
    clear();
    return null;
  }
}

export function clear(): void {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Nothing to do.
  }
}
