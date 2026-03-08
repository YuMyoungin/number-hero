import { describe, it, expect } from 'vitest';
import Decimal from 'break_infinity.js';
import type { GameState } from '../types/index.js';
import {
  ACHIEVEMENTS,
  checkAchievements,
  getAchievementMultipliers,
} from './achievements.js';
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

describe('achievements', () => {
  describe('ACHIEVEMENTS', () => {
    it('has at least 14 achievements', () => {
      expect(ACHIEVEMENTS.length).toBeGreaterThanOrEqual(14);
    });

    it('has stage and combat categories', () => {
      const categories = new Set(ACHIEVEMENTS.map((a) => a.category));
      expect(categories.has('stage')).toBe(true);
      expect(categories.has('combat')).toBe(true);
    });

    it('has kill_1 achievement', () => {
      const a = ACHIEVEMENTS.find((a) => a.id === 'kill_1');
      expect(a).toBeDefined();
      expect(a?.reward.type).toBe('none');
    });

    it('has stage_1000 achievement', () => {
      const a = ACHIEVEMENTS.find((a) => a.id === 'stage_1000');
      expect(a).toBeDefined();
      expect(a?.reward.type).toBe('gold_multiplier');
    });
  });

  describe('checkAchievements', () => {
    it('returns empty when no conditions met', () => {
      const state = makeState();
      const newlyCompleted = checkAchievements(state);
      // stage_10 requires highestStage >= 10, initial is 1
      // kill_1 requires totalMonstersKilled >= 1, initial is 0
      expect(newlyCompleted).not.toContain('stage_10');
      expect(newlyCompleted).not.toContain('kill_1');
    });

    it('returns kill_1 when first monster killed', () => {
      const state = makeState({
        stats: {
          ...INITIAL_STATE.stats,
          totalMonstersKilled: 1,
          totalBreakthroughs: 0,
          totalPrestige: 0,
        },
      });
      const newlyCompleted = checkAchievements(state);
      expect(newlyCompleted).toContain('kill_1');
    });

    it('returns stage_10 when highestStage >= 10', () => {
      const state = makeState({
        combat: { ...INITIAL_STATE.combat, highestStage: 10 },
      });
      const newlyCompleted = checkAchievements(state);
      expect(newlyCompleted).toContain('stage_10');
    });

    it('does not return already completed achievements', () => {
      const state = makeState({
        achievements: { completed: ['stage_10'], progress: {} },
        combat: { ...INITIAL_STATE.combat, highestStage: 10 },
      });
      const newlyCompleted = checkAchievements(state);
      expect(newlyCompleted).not.toContain('stage_10');
    });

    it('returns breakthrough_100 when totalBreakthroughs >= 100', () => {
      const state = makeState({
        stats: {
          ...INITIAL_STATE.stats,
          totalBreakthroughs: 100,
          totalPrestige: 0,
        },
      });
      const newlyCompleted = checkAchievements(state);
      expect(newlyCompleted).toContain('breakthrough_100');
    });

    it('returns multiple achievements when conditions met', () => {
      const state = makeState({
        combat: { ...INITIAL_STATE.combat, highestStage: 50 },
        stats: {
          ...INITIAL_STATE.stats,
          totalMonstersKilled: 1,
          totalBreakthroughs: 0,
          totalPrestige: 0,
        },
      });
      const newlyCompleted = checkAchievements(state);
      expect(newlyCompleted).toContain('stage_10');
      expect(newlyCompleted).toContain('stage_50');
      expect(newlyCompleted).toContain('kill_1');
    });
  });

  describe('getAchievementMultipliers', () => {
    it('returns 1x for empty completed list', () => {
      const mult = getAchievementMultipliers([]);
      expect(mult.goldMultiplier.toNumber()).toBe(1);
      expect(mult.attackMultiplier.toNumber()).toBe(1);
    });

    it('applies gold_multiplier from stage_10', () => {
      const mult = getAchievementMultipliers(['stage_10']);
      expect(mult.goldMultiplier.toNumber()).toBeCloseTo(1.1, 5);
    });

    it('applies attack_multiplier from stage_50', () => {
      const mult = getAchievementMultipliers(['stage_50']);
      expect(mult.attackMultiplier.toNumber()).toBeCloseTo(1.1, 5);
    });

    it('multiplies multiple gold multipliers', () => {
      const mult = getAchievementMultipliers(['stage_10', 'stage_100']);
      // 1.1 * 1.2 = 1.32
      expect(mult.goldMultiplier.toNumber()).toBeCloseTo(1.1 * 1.2, 5);
    });

    it('ignores unknown achievement ids', () => {
      const mult = getAchievementMultipliers(['unknown_achievement']);
      expect(mult.goldMultiplier.toNumber()).toBe(1);
      expect(mult.attackMultiplier.toNumber()).toBe(1);
    });
  });
});
