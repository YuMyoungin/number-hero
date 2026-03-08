import { describe, it, expect } from 'vitest';
import Decimal from 'break_infinity.js';
import type { GameState } from '../types/index.js';
import {
  checkLimitBreakCondition,
  calculateLimitBreakEffect,
  activateLimitBreak,
} from './limitBreak.js';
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

describe('limitBreak', () => {
  describe('checkLimitBreakCondition', () => {
    it('returns false when DPS < maxHP × 100', () => {
      const state = makeState({
        upgrades: { attackPower: 0, attackSpeed: 0, goldGain: 0 },
        combat: {
          ...INITIAL_STATE.combat,
          currentMonster: {
            id: 'test',
            nameKo: '슬라임',
            nameEn: 'Slime',
            emoji: '🟢',
            maxHP: new Decimal(1000),
            currentHP: new Decimal(1000),
          },
        },
      });
      // DPS at level 0 = 1 × 1 = 1, threshold = 100000
      expect(checkLimitBreakCondition(state)).toBe(false);
    });

    it('returns true when DPS >= maxHP × 100', () => {
      const state = makeState({
        upgrades: { attackPower: 0, attackSpeed: 0, goldGain: 0 },
        combat: {
          ...INITIAL_STATE.combat,
          currentMonster: {
            id: 'test',
            nameKo: '슬라임',
            nameEn: 'Slime',
            emoji: '🟢',
            maxHP: new Decimal(0.001),
            currentHP: new Decimal(0.001),
          },
        },
      });
      // DPS = 1, threshold = 0.001 × 100 = 0.1, so 1 >= 0.1
      expect(checkLimitBreakCondition(state)).toBe(true);
    });
  });

  describe('calculateLimitBreakEffect', () => {
    it('returns correct effect structure', () => {
      const state = makeState({
        upgrades: { attackPower: 0, attackSpeed: 0, goldGain: 0 },
        combat: {
          ...INITIAL_STATE.combat,
          currentMonster: {
            id: 'test',
            nameKo: '슬라임',
            nameEn: 'Slime',
            emoji: '🟢',
            maxHP: new Decimal(0.001),
            currentHP: new Decimal(0.001),
          },
        },
      });
      const effect = calculateLimitBreakEffect(state);
      expect(effect.tempDPSBoostSeconds).toBe(30);
      expect(effect.tempDPSBoostMultiplier).toBe(5);
      expect(effect.skipStages).toBeGreaterThanOrEqual(0);
      expect(effect.goldMultiplier.toNumber()).toBeGreaterThan(0);
    });

    it('skipStages is capped at 500', () => {
      const state = makeState({
        upgrades: { attackPower: 1000, attackSpeed: 1000, goldGain: 0 },
        combat: {
          ...INITIAL_STATE.combat,
          currentMonster: {
            id: 'test',
            nameKo: '슬라임',
            nameEn: 'Slime',
            emoji: '🟢',
            maxHP: new Decimal(0.001),
            currentHP: new Decimal(0.001),
          },
        },
      });
      const effect = calculateLimitBreakEffect(state);
      expect(effect.skipStages).toBeLessThanOrEqual(500);
    });

    it('goldMultiplier is capped at 1e6', () => {
      const state = makeState({
        upgrades: { attackPower: 1000, attackSpeed: 1000, goldGain: 0 },
        combat: {
          ...INITIAL_STATE.combat,
          currentMonster: {
            id: 'test',
            nameKo: '슬라임',
            nameEn: 'Slime',
            emoji: '🟢',
            maxHP: new Decimal(0.001),
            currentHP: new Decimal(0.001),
          },
        },
      });
      const effect = calculateLimitBreakEffect(state);
      expect(effect.goldMultiplier.toNumber()).toBeLessThanOrEqual(1e6);
    });
  });

  describe('activateLimitBreak', () => {
    it('increments totalBreakthroughs', () => {
      const state = makeState({
        upgrades: { attackPower: 0, attackSpeed: 0, goldGain: 0 },
        combat: {
          ...INITIAL_STATE.combat,
          currentMonster: {
            id: 'test',
            nameKo: '슬라임',
            nameEn: 'Slime',
            emoji: '🟢',
            maxHP: new Decimal(0.001),
            currentHP: new Decimal(0.001),
          },
        },
      });
      const result = activateLimitBreak(state);
      expect(result.stats?.totalBreakthroughs).toBe(1);
    });

    it('multiplies gold', () => {
      const state = makeState({
        gold: new Decimal(100),
        upgrades: { attackPower: 0, attackSpeed: 0, goldGain: 0 },
        combat: {
          ...INITIAL_STATE.combat,
          currentMonster: {
            id: 'test',
            nameKo: '슬라임',
            nameEn: 'Slime',
            emoji: '🟢',
            maxHP: new Decimal(0.001),
            currentHP: new Decimal(0.001),
          },
        },
      });
      const effect = calculateLimitBreakEffect(state);
      const result = activateLimitBreak(state);
      expect(result.gold?.toNumber()).toBeCloseTo(
        new Decimal(100).mul(effect.goldMultiplier).toNumber(),
        0,
      );
    });

    it('adds DPS boost buff to skills', () => {
      const state = makeState({
        upgrades: { attackPower: 0, attackSpeed: 0, goldGain: 0 },
        combat: {
          ...INITIAL_STATE.combat,
          currentMonster: {
            id: 'test',
            nameKo: '슬라임',
            nameEn: 'Slime',
            emoji: '🟢',
            maxHP: new Decimal(0.001),
            currentHP: new Decimal(0.001),
          },
        },
      });
      const result = activateLimitBreak(state);
      const buff = result.skills?.activeBuffs.find(
        (b) => b.skillId === '__limit_break__',
      );
      expect(buff).toBeDefined();
      expect(buff?.value).toBe(5);
      expect(buff?.remainingSeconds).toBe(30);
    });

    it('advances stage by skipStages', () => {
      const state = makeState({
        upgrades: { attackPower: 0, attackSpeed: 0, goldGain: 0 },
        combat: {
          ...INITIAL_STATE.combat,
          currentStage: 10,
          currentMonster: {
            id: 'test',
            nameKo: '슬라임',
            nameEn: 'Slime',
            emoji: '🟢',
            maxHP: new Decimal(0.001),
            currentHP: new Decimal(0.001),
          },
        },
      });
      const effect = calculateLimitBreakEffect(state);
      const result = activateLimitBreak(state);
      expect(result.combat?.currentStage).toBe(10 + effect.skipStages);
    });
  });
});
