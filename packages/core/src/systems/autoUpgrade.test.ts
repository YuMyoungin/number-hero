import { describe, it, expect } from 'vitest';
import Decimal from 'break_infinity.js';
import type { GameState } from '../types/index.js';
import { autoUpgradeTick } from './autoUpgrade.js';
import { INITIAL_STATE } from '../store/gameStore.js';

function makeState(overrides: Partial<GameState> = {}): GameState {
  return {
    ...INITIAL_STATE,
    skills: {
      unlockedIds: [],
      cooldowns: {},
      activeBuffs: [],
    },
    stats: {
      ...INITIAL_STATE.stats,
      totalBreakthroughs: 0,
      totalPrestige: 0,
    },
    ...overrides,
  };
}

describe('autoUpgradeTick', () => {
  it('returns null when autoUpgrade is disabled', () => {
    const state = makeState({
      settings: { ...INITIAL_STATE.settings, autoUpgrade: false },
      gold: new Decimal(10000),
      prestige: { ...INITIAL_STATE.prestige, upgrades: { auto_upgrade_unlock: 1 } },
    });
    expect(autoUpgradeTick(state)).toBeNull();
  });

  it('returns null when auto_upgrade_unlock prestige level is 0', () => {
    const state = makeState({
      settings: { ...INITIAL_STATE.settings, autoUpgrade: true },
      gold: new Decimal(10000),
      prestige: { ...INITIAL_STATE.prestige, upgrades: { auto_upgrade_unlock: 0 } },
    });
    expect(autoUpgradeTick(state)).toBeNull();
  });

  it('returns null when auto_upgrade_unlock prestige is not purchased', () => {
    const state = makeState({
      settings: { ...INITIAL_STATE.settings, autoUpgrade: true },
      gold: new Decimal(10000),
      prestige: { ...INITIAL_STATE.prestige, upgrades: {} },
    });
    expect(autoUpgradeTick(state)).toBeNull();
  });

  it('returns null when gold is insufficient for any upgrade', () => {
    const state = makeState({
      settings: { ...INITIAL_STATE.settings, autoUpgrade: true },
      gold: new Decimal(0),
      prestige: { ...INITIAL_STATE.prestige, upgrades: { auto_upgrade_unlock: 1 } },
      upgrades: { attackPower: 0, attackSpeed: 0, goldGain: 0 },
    });
    expect(autoUpgradeTick(state)).toBeNull();
  });

  it('purchases cheapest upgrade in balanced mode', () => {
    const state = makeState({
      settings: { ...INITIAL_STATE.settings, autoUpgrade: true, autoUpgradePriority: 'balanced' },
      gold: new Decimal(10000),
      prestige: { ...INITIAL_STATE.prestige, upgrades: { auto_upgrade_unlock: 1 } },
      upgrades: { attackPower: 0, attackSpeed: 0, goldGain: 0 },
    });
    const result = autoUpgradeTick(state);
    // attackPower baseCost=10, attackSpeed baseCost=25, goldGain baseCost=15
    // cheapest is attackPower at 10 gold
    expect(result).toBe('attackPower');
  });

  it('prioritizes attackPower in attack mode', () => {
    const state = makeState({
      settings: { ...INITIAL_STATE.settings, autoUpgrade: true, autoUpgradePriority: 'attack' },
      gold: new Decimal(10000),
      prestige: { ...INITIAL_STATE.prestige, upgrades: { auto_upgrade_unlock: 1 } },
      upgrades: { attackPower: 0, attackSpeed: 0, goldGain: 0 },
    });
    expect(autoUpgradeTick(state)).toBe('attackPower');
  });

  it('prioritizes attackSpeed in speed mode', () => {
    const state = makeState({
      settings: { ...INITIAL_STATE.settings, autoUpgrade: true, autoUpgradePriority: 'speed' },
      gold: new Decimal(10000),
      prestige: { ...INITIAL_STATE.prestige, upgrades: { auto_upgrade_unlock: 1 } },
      upgrades: { attackPower: 0, attackSpeed: 0, goldGain: 0 },
    });
    expect(autoUpgradeTick(state)).toBe('attackSpeed');
  });

  it('prioritizes goldGain in gold mode', () => {
    const state = makeState({
      settings: { ...INITIAL_STATE.settings, autoUpgrade: true, autoUpgradePriority: 'gold' },
      gold: new Decimal(10000),
      prestige: { ...INITIAL_STATE.prestige, upgrades: { auto_upgrade_unlock: 1 } },
      upgrades: { attackPower: 0, attackSpeed: 0, goldGain: 0 },
    });
    expect(autoUpgradeTick(state)).toBe('goldGain');
  });

  it('respects 10% gold cap — does not buy if cost exceeds 10% of gold', () => {
    // attackPower baseCost = 10, gold = 50 => 10% = 5 => cost(10) > 5
    const state = makeState({
      settings: { ...INITIAL_STATE.settings, autoUpgrade: true, autoUpgradePriority: 'attack' },
      gold: new Decimal(50),
      prestige: { ...INITIAL_STATE.prestige, upgrades: { auto_upgrade_unlock: 1 } },
      upgrades: { attackPower: 0, attackSpeed: 0, goldGain: 0 },
    });
    // 10% of 50 = 5, but attackPower costs 10 at level 0 => null
    expect(autoUpgradeTick(state)).toBeNull();
  });

  it('buys upgrade when cost is within 10% gold cap', () => {
    // attackPower cost at level 0 = 10, gold = 100 => 10% = 10 => exactly affordable
    const state = makeState({
      settings: { ...INITIAL_STATE.settings, autoUpgrade: true, autoUpgradePriority: 'attack' },
      gold: new Decimal(100),
      prestige: { ...INITIAL_STATE.prestige, upgrades: { auto_upgrade_unlock: 1 } },
      upgrades: { attackPower: 0, attackSpeed: 0, goldGain: 0 },
    });
    expect(autoUpgradeTick(state)).toBe('attackPower');
  });
});
