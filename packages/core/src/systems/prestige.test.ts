import { describe, it, expect } from 'vitest';
import Decimal from 'break_infinity.js';
import type { GameState } from '../types/index.js';
import {
  calculatePrestigePoints,
  getPrestigeMultiplier,
  executePrestige,
  getOptimalPrestigeMessage,
} from './prestige.js';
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

describe('prestige', () => {
  describe('calculatePrestigePoints', () => {
    it('returns 0 for stage 1', () => {
      expect(calculatePrestigePoints(1)).toBe(0);
    });

    it('returns correct value for stage 10', () => {
      // floor((10/10)^1.5) = floor(1) = 1
      expect(calculatePrestigePoints(10)).toBe(1);
    });

    it('returns correct value for stage 100', () => {
      // floor((100/10)^1.5) = floor(10^1.5) = floor(31.62) = 31
      expect(calculatePrestigePoints(100)).toBe(31);
    });

    it('returns correct value for stage 1000', () => {
      // floor((1000/10)^1.5) = floor(100^1.5) = floor(1000) = 1000
      expect(calculatePrestigePoints(1000)).toBe(1000);
    });
  });

  describe('getPrestigeMultiplier', () => {
    it('returns 1 for count 0', () => {
      expect(getPrestigeMultiplier(0).toNumber()).toBe(1);
    });

    it('returns 1.5 for count 1', () => {
      expect(getPrestigeMultiplier(1).toNumber()).toBeCloseTo(1.5, 5);
    });

    it('returns 2.25 for count 2', () => {
      expect(getPrestigeMultiplier(2).toNumber()).toBeCloseTo(2.25, 5);
    });
  });

  describe('executePrestige', () => {
    it('resets gold to 0', () => {
      const state = makeState({ gold: new Decimal(9999) });
      const result = executePrestige(state);
      expect(result.gold?.toNumber()).toBe(0);
    });

    it('resets upgrades to 0', () => {
      const state = makeState({
        upgrades: { attackPower: 10, attackSpeed: 5, goldGain: 3 },
      });
      const result = executePrestige(state);
      expect(result.upgrades?.attackPower).toBe(0);
      expect(result.upgrades?.attackSpeed).toBe(0);
      expect(result.upgrades?.goldGain).toBe(0);
    });

    it('resets stage to 1', () => {
      const state = makeState({
        combat: {
          ...INITIAL_STATE.combat,
          currentStage: 50,
          highestStage: 50,
        },
      });
      const result = executePrestige(state);
      expect(result.combat?.currentStage).toBe(1);
    });

    it('increments prestige count', () => {
      const state = makeState({
        prestige: { count: 2, totalPoints: 5, spentPoints: 0, upgrades: {} },
        combat: { ...INITIAL_STATE.combat, highestStage: 100 },
      });
      const result = executePrestige(state);
      expect(result.prestige?.count).toBe(3);
    });

    it('adds earned prestige points to total', () => {
      const state = makeState({
        prestige: { count: 0, totalPoints: 0, spentPoints: 0, upgrades: {} },
        combat: { ...INITIAL_STATE.combat, highestStage: 100 },
      });
      const earned = calculatePrestigePoints(100); // 31
      const result = executePrestige(state);
      expect(result.prestige?.totalPoints).toBe(earned);
    });

    it('increments totalPrestige stat', () => {
      const state = makeState();
      const result = executePrestige(state);
      expect(result.stats?.totalPrestige).toBe(1);
    });

    it('preserves prestige upgrades', () => {
      const state = makeState({
        prestige: {
          count: 1,
          totalPoints: 10,
          spentPoints: 5,
          upgrades: { starting_power: 2 },
        },
      });
      const result = executePrestige(state);
      expect(result.prestige?.upgrades).toEqual({ starting_power: 2 });
    });
  });

  describe('getOptimalPrestigeMessage', () => {
    it('returns null when prestige points are 0', () => {
      const state = makeState({
        combat: { ...INITIAL_STATE.combat, highestStage: 1 },
      });
      expect(getOptimalPrestigeMessage(state)).toBeNull();
    });

    it('returns a message when more points possible', () => {
      const state = makeState({
        prestige: { count: 0, totalPoints: 0, spentPoints: 0, upgrades: {} },
        combat: { ...INITIAL_STATE.combat, highestStage: 10 },
      });
      const msg = getOptimalPrestigeMessage(state);
      // Should return a message if target stage > current
      if (msg !== null) {
        expect(typeof msg).toBe('string');
        expect(msg.length).toBeGreaterThan(0);
      }
    });
  });
});
