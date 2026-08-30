import { describe, it, expect, beforeEach } from 'vitest';
import { load, save, clear, MAX_AGE_MS, STORAGE_KEY } from './persistence';
import type { StoreState } from '../types/domain';

const fake = { orders: [] } as unknown as StoreState;
const NOW = 1_800_000_000_000;

describe('persistence', () => {
  beforeEach(() => localStorage.clear());

  it('returns null when nothing is stored', () => {
    expect(load(NOW)).toBeNull();
  });

  it('round-trips state saved moments ago', () => {
    save(fake, NOW);
    expect(load(NOW + 1000)).toEqual(fake);
  });

  it('returns state just inside the 24 hour window', () => {
    save(fake, NOW);
    expect(load(NOW + MAX_AGE_MS - 1)).toEqual(fake);
  });

  it('discards state older than 24 hours', () => {
    save(fake, NOW);
    expect(load(NOW + MAX_AGE_MS + 1)).toBeNull();
  });

  it('removes the expired entry rather than leaving it', () => {
    save(fake, NOW);
    load(NOW + MAX_AGE_MS + 1);
    expect(localStorage.getItem(STORAGE_KEY)).toBeNull();
  });

  it('survives corrupt stored data', () => {
    localStorage.setItem(STORAGE_KEY, 'not json');
    expect(load(NOW)).toBeNull();
  });

  it('clear removes the entry', () => {
    save(fake, NOW);
    clear();
    expect(load(NOW)).toBeNull();
  });
});
