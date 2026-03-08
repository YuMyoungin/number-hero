import { describe, it, expect } from 'vitest';
import Decimal from 'break_infinity.js';
import { exportSave, importSave } from './importExport.js';
import { INITIAL_STATE } from '../gameStore.js';
import type { GameState } from '../../types/index.js';

function makeState(overrides: Partial<GameState> = {}): GameState {
  return {
    ...INITIAL_STATE,
    gold: new Decimal(999),
    ...overrides,
  } as GameState;
}

describe('exportSave', () => {
  it('returns a base64-encoded string', () => {
    const state = makeState();
    const exported = exportSave(state);
    expect(typeof exported).toBe('string');
    // Base64 only contains alphanumeric, +, /, =
    expect(exported).toMatch(/^[A-Za-z0-9+/=]+$/);
  });

  it('encodes gold as a string inside the JSON', () => {
    const state = makeState({ gold: new Decimal('1e30') });
    const exported = exportSave(state);
    const decoded = JSON.parse(Buffer.from(exported, 'base64').toString('utf-8')) as Record<string, unknown>;
    expect(typeof decoded.gold).toBe('string');
  });
});

describe('importSave', () => {
  it('restores gold as a Decimal', () => {
    const state = makeState({ gold: new Decimal(12345) });
    const exported = exportSave(state);
    const imported = importSave(exported);

    expect(imported.gold).toBeInstanceOf(Decimal);
    expect(imported.gold!.toNumber()).toBeCloseTo(12345);
  });

  it('restores monster HP as Decimal', () => {
    const state = makeState();
    const exported = exportSave(state);
    const imported = importSave(exported);

    expect(imported.combat!.currentMonster.maxHP).toBeInstanceOf(Decimal);
    expect(imported.combat!.currentMonster.currentHP).toBeInstanceOf(Decimal);
  });

  it('round-trips all basic fields correctly', () => {
    const state = makeState({
      upgrades: { attackPower: 5, attackSpeed: 3, goldGain: 2 },
    });
    const exported = exportSave(state);
    const imported = importSave(exported);

    expect(imported.upgrades!.attackPower).toBe(5);
    expect(imported.upgrades!.attackSpeed).toBe(3);
    expect(imported.upgrades!.goldGain).toBe(2);
  });

  it('round-trips prestige count', () => {
    const state = makeState();
    state.prestige.count = 7;
    const exported = exportSave(state);
    const imported = importSave(exported);

    expect(imported.prestige!.count).toBe(7);
  });

  it('throws on invalid JSON after decoding', () => {
    // Base64-encode something that is not valid JSON
    const invalidEncoded = Buffer.from('not valid json {{{', 'utf-8').toString('base64');
    expect(() => importSave(invalidEncoded)).toThrow();
  });
});
