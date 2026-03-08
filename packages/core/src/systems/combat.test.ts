import { describe, it, expect } from 'vitest';
import Decimal from 'break_infinity.js';
import { calculateTotalDPS, combatTick, calculateMonsterGold } from './combat.js';
import { INITIAL_STATE } from '../store/gameStore.js';
import type { GameState } from '../types/index.js';

function makeState(overrides: Partial<GameState> = {}): GameState {
  return {
    ...INITIAL_STATE,
    gold: new Decimal(0),
    ...overrides,
  } as GameState;
}

describe('calculateTotalDPS', () => {
  it('returns 1 when all upgrades are level 0 and prestige is 0', () => {
    const state = makeState();
    const dps = calculateTotalDPS(state);
    // attackPower(0) = 1, attackSpeed(0) = 1, prestige(0) = 1
    expect(dps.toNumber()).toBeCloseTo(1);
  });

  it('increases with attack power upgrades', () => {
    const stateLv0 = makeState();
    const stateLv1 = makeState({ upgrades: { attackPower: 1, attackSpeed: 0, goldGain: 0 } });
    const dps0 = calculateTotalDPS(stateLv0);
    const dps1 = calculateTotalDPS(stateLv1);
    expect(dps1.gt(dps0)).toBe(true);
  });

  it('increases with attack speed upgrades', () => {
    const stateLv0 = makeState();
    const stateLv1 = makeState({ upgrades: { attackPower: 0, attackSpeed: 1, goldGain: 0 } });
    expect(calculateTotalDPS(stateLv1).gt(calculateTotalDPS(stateLv0))).toBe(true);
  });

  it('scales with prestige multiplier', () => {
    const state0 = makeState();
    const state1 = makeState({ prestige: { ...INITIAL_STATE.prestige, count: 1 } });
    const dps0 = calculateTotalDPS(state0);
    const dps1 = calculateTotalDPS(state1);
    expect(dps1.toNumber()).toBeCloseTo(dps0.toNumber() * 1.5);
  });

  it('combines all multipliers', () => {
    const state = makeState({
      upgrades: { attackPower: 2, attackSpeed: 2, goldGain: 0 },
      prestige: { ...INITIAL_STATE.prestige, count: 1 },
    });
    const dps = calculateTotalDPS(state);
    // 1.15^2 × 1.10^2 × 1.5
    const expected = Math.pow(1.15, 2) * Math.pow(1.10, 2) * 1.5;
    expect(dps.toNumber()).toBeCloseTo(expected);
  });
});

describe('combatTick', () => {
  it('reduces monster HP by damage', () => {
    const state = makeState();
    // DPS = 1, delta = 1 second
    const result = combatTick(1, state);
    if (!result.monsterDied) {
      const initialHP = state.combat.currentMonster.currentHP;
      expect(result.monsterHP!.lt(initialHP)).toBe(true);
    }
  });

  it('reports monster death when damage exceeds HP', () => {
    const state = makeState({
      upgrades: { attackPower: 100, attackSpeed: 100, goldGain: 0 },
    });
    // With extremely high DPS, monster should die in 1 second
    const result = combatTick(1, state);
    expect(result.monsterDied).toBe(true);
    expect(result.goldEarned).toBeDefined();
  });

  it('does not kill monster on small tick', () => {
    const state = makeState();
    // Tiny tick, DPS=1, but monster HP is much higher
    const result = combatTick(0.0001, state);
    // Stage 1 monster HP = 10 × 1.5^1 = 15, damage = 0.0001
    expect(result.monsterDied).toBe(false);
    expect(result.monsterHP).toBeDefined();
  });

  it('gold earned on death is a Decimal', () => {
    const state = makeState({
      upgrades: { attackPower: 200, attackSpeed: 200, goldGain: 0 },
    });
    const result = combatTick(10, state);
    expect(result.monsterDied).toBe(true);
    expect(result.goldEarned).toBeInstanceOf(Decimal);
  });
});

describe('calculateMonsterGold', () => {
  it('returns a Decimal', () => {
    const state = makeState();
    expect(calculateMonsterGold(state)).toBeInstanceOf(Decimal);
  });

  it('boss gives 10x gold of normal', () => {
    const normalState = makeState({
      combat: {
        ...INITIAL_STATE.combat,
        currentStage: 5,
        isBossFight: false,
      },
    });
    const bossState = makeState({
      combat: {
        ...INITIAL_STATE.combat,
        currentStage: 5,
        isBossFight: true,
      },
    });
    const normalGold = calculateMonsterGold(normalState);
    const bossGold = calculateMonsterGold(bossState);
    expect(bossGold.toNumber()).toBeCloseTo(normalGold.toNumber() * 10);
  });

  it('gold increases with goldGain upgrade', () => {
    const stateLv0 = makeState();
    const stateLv5 = makeState({ upgrades: { attackPower: 0, attackSpeed: 0, goldGain: 5 } });
    expect(calculateMonsterGold(stateLv5).gt(calculateMonsterGold(stateLv0))).toBe(true);
  });
});
