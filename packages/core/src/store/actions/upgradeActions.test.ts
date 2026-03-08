import { describe, it, expect, beforeEach } from 'vitest';
import Decimal from 'break_infinity.js';
import { canAffordUpgrade } from './upgradeActions.js';
import { useGameStore, INITIAL_STATE } from '../gameStore.js';
import type { GameState } from '../../types/index.js';
import { getUpgradeCost } from '../../data/upgrades.js';

function makeState(overrides: Partial<GameState> = {}): GameState {
  return {
    ...INITIAL_STATE,
    gold: new Decimal(0),
    ...overrides,
  } as GameState;
}

describe('canAffordUpgrade', () => {
  it('returns false when gold is insufficient', () => {
    const state = makeState({ gold: new Decimal(0) });
    expect(canAffordUpgrade(state, 'attackPower')).toBe(false);
  });

  it('returns true when gold equals the cost exactly', () => {
    const cost = getUpgradeCost('attackPower', 0);
    const state = makeState({ gold: cost });
    expect(canAffordUpgrade(state, 'attackPower')).toBe(true);
  });

  it('returns true when gold exceeds the cost', () => {
    const state = makeState({ gold: new Decimal(1000) });
    expect(canAffordUpgrade(state, 'attackPower')).toBe(true);
  });

  it('checks cost based on current level', () => {
    const state = makeState({
      gold: new Decimal(11),
      upgrades: { attackPower: 1, attackSpeed: 0, goldGain: 0 },
    });
    // Level 1 cost: 10 × 1.07 = 10.7
    expect(canAffordUpgrade(state, 'attackPower')).toBe(true);
  });
});

describe('useGameStore buyUpgrade', () => {
  beforeEach(() => {
    useGameStore.setState({
      ...INITIAL_STATE,
      gold: new Decimal(1000),
    });
  });

  it('deducts gold and increments level on purchase', () => {
    const costBefore = getUpgradeCost('attackPower', 0);
    useGameStore.getState().buyUpgrade('attackPower');

    const state = useGameStore.getState();
    expect(state.upgrades.attackPower).toBe(1);
    expect(state.gold.toNumber()).toBeCloseTo(1000 - costBefore.toNumber());
  });

  it('does not purchase when gold is insufficient', () => {
    useGameStore.setState({ gold: new Decimal(0) });
    useGameStore.getState().buyUpgrade('attackPower');

    const state = useGameStore.getState();
    expect(state.upgrades.attackPower).toBe(0);
    expect(state.gold.toNumber()).toBe(0);
  });

  it('can purchase multiple different upgrades', () => {
    useGameStore.getState().buyUpgrade('attackPower');
    useGameStore.getState().buyUpgrade('attackSpeed');
    useGameStore.getState().buyUpgrade('goldGain');

    const state = useGameStore.getState();
    expect(state.upgrades.attackPower).toBe(1);
    expect(state.upgrades.attackSpeed).toBe(1);
    expect(state.upgrades.goldGain).toBe(1);
  });
});
