import { describe, it, expect } from 'vitest';
import Decimal from 'break_infinity.js';
import { calculateOfflineRewards } from './offlineRewards.js';
import { INITIAL_STATE } from '../store/gameStore.js';
import type { GameState } from '../types/index.js';

function makeState(overrides: Partial<GameState> = {}): GameState {
  return {
    ...INITIAL_STATE,
    gold: new Decimal(0),
    ...overrides,
  } as GameState;
}

describe('calculateOfflineRewards', () => {
  it('returns a Decimal', () => {
    const state = makeState();
    const result = calculateOfflineRewards(60000, state);
    expect(result).toBeInstanceOf(Decimal);
  });

  it('returns 0 for 0 elapsed time', () => {
    const state = makeState();
    const result = calculateOfflineRewards(0, state);
    expect(result.toNumber()).toBe(0);
  });

  it('applies 0.5 efficiency factor', () => {
    const state = makeState();
    // DPS = 1, goldGain multiplier = 1, 1000ms = 1 second
    // Expected: 1 × 1 × 1 × 0.5 = 0.5
    const result = calculateOfflineRewards(1000, state);
    expect(result.toNumber()).toBeCloseTo(0.5);
  });

  it('caps at 24 hours maximum', () => {
    const state = makeState();
    const exactlyMax = calculateOfflineRewards(86400000, state);
    const overMax = calculateOfflineRewards(86400000 * 2, state);
    expect(overMax.toNumber()).toBeCloseTo(exactlyMax.toNumber());
  });

  it('scales with DPS upgrades', () => {
    const stateLv0 = makeState();
    const stateLv5 = makeState({ upgrades: { attackPower: 5, attackSpeed: 0, goldGain: 0 } });
    const reward0 = calculateOfflineRewards(60000, stateLv0);
    const reward5 = calculateOfflineRewards(60000, stateLv5);
    expect(reward5.gt(reward0)).toBe(true);
  });

  it('scales with gold gain upgrades', () => {
    const stateLv0 = makeState();
    const stateGold = makeState({ upgrades: { attackPower: 0, attackSpeed: 0, goldGain: 5 } });
    const reward0 = calculateOfflineRewards(60000, stateLv0);
    const rewardGold = calculateOfflineRewards(60000, stateGold);
    expect(rewardGold.gt(reward0)).toBe(true);
  });

  it('scales with prestige count', () => {
    const state0 = makeState();
    const state1 = makeState({ prestige: { ...INITIAL_STATE.prestige, count: 1 } });
    const reward0 = calculateOfflineRewards(60000, state0);
    const reward1 = calculateOfflineRewards(60000, state1);
    expect(reward1.gt(reward0)).toBe(true);
  });

  it('longer time yields proportionally more gold (below cap)', () => {
    const state = makeState();
    const reward1hr = calculateOfflineRewards(3600000, state);
    const reward2hr = calculateOfflineRewards(7200000, state);
    expect(reward2hr.toNumber()).toBeCloseTo(reward1hr.toNumber() * 2);
  });
});
