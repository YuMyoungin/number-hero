import { describe, it, expect, vi, beforeEach } from 'vitest';
import Decimal from 'break_infinity.js';
import { saveGame, loadGame, createAutoSave } from './autoSave.js';
import type { StorageAdapter } from './index.js';
import { SAVE_KEY } from './index.js';
import { INITIAL_STATE } from '../gameStore.js';
import type { GameState } from '../../types/index.js';

function createMockAdapter(): StorageAdapter & { store: Record<string, string> } {
  const store: Record<string, string> = {};
  return {
    store,
    getItem: vi.fn(async (key: string) => store[key] ?? null),
    setItem: vi.fn(async (key: string, value: string) => {
      store[key] = value;
    }),
  };
}

function makeState(overrides: Partial<GameState> = {}): GameState {
  return {
    ...INITIAL_STATE,
    gold: new Decimal(500),
    ...overrides,
  } as GameState;
}

describe('saveGame', () => {
  it('saves state as JSON to storage', async () => {
    const adapter = createMockAdapter();
    const state = makeState();
    await saveGame(state, adapter);

    expect(adapter.setItem).toHaveBeenCalledWith(SAVE_KEY, expect.any(String));
    const saved = JSON.parse(adapter.store[SAVE_KEY]);
    expect(saved.gold).toBe('500');
  });

  it('serializes Decimal fields to strings', async () => {
    const adapter = createMockAdapter();
    const state = makeState({ gold: new Decimal('1e50') });
    await saveGame(state, adapter);

    const saved = JSON.parse(adapter.store[SAVE_KEY]);
    expect(typeof saved.gold).toBe('string');
    expect(typeof saved.combat.currentMonster.maxHP).toBe('string');
    expect(typeof saved.combat.currentMonster.currentHP).toBe('string');
  });
});

describe('loadGame', () => {
  it('returns null when no save data exists', async () => {
    const adapter = createMockAdapter();
    const result = await loadGame(adapter);
    expect(result).toBeNull();
  });

  it('restores state from storage', async () => {
    const adapter = createMockAdapter();
    const state = makeState({ gold: new Decimal(12345) });
    await saveGame(state, adapter);

    const loaded = await loadGame(adapter);
    expect(loaded).not.toBeNull();
    expect(loaded!.gold).toBeInstanceOf(Decimal);
    expect(loaded!.gold!.toNumber()).toBeCloseTo(12345);
  });

  it('restores monster HP as Decimal', async () => {
    const adapter = createMockAdapter();
    const state = makeState();
    await saveGame(state, adapter);

    const loaded = await loadGame(adapter);
    expect(loaded!.combat!.currentMonster.maxHP).toBeInstanceOf(Decimal);
    expect(loaded!.combat!.currentMonster.currentHP).toBeInstanceOf(Decimal);
  });

  it('returns null on invalid JSON', async () => {
    const adapter = createMockAdapter();
    adapter.store[SAVE_KEY] = 'invalid json {{{';
    const result = await loadGame(adapter);
    expect(result).toBeNull();
  });
});

describe('createAutoSave', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  it('debounces saves by 5 seconds', async () => {
    const adapter = createMockAdapter();
    const autoSave = createAutoSave(adapter);
    const state = makeState();

    autoSave(state);
    autoSave(state);
    autoSave(state);

    expect(adapter.setItem).not.toHaveBeenCalled();

    await vi.runAllTimersAsync();

    expect(adapter.setItem).toHaveBeenCalledTimes(1);
  });

  it('saves after the debounce period', async () => {
    const adapter = createMockAdapter();
    const autoSave = createAutoSave(adapter);
    const state = makeState();

    autoSave(state);
    await vi.runAllTimersAsync();

    expect(adapter.setItem).toHaveBeenCalledOnce();
  });
});
