import { describe, it, expect } from 'vitest';
import Decimal from 'break_infinity.js';
import type { GameState } from '../types/index.js';
import {
  PRESTIGE_UPGRADES,
  buyPrestigeUpgrade,
  getPrestigeUpgradeEffect,
} from './prestigeShop.js';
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

describe('prestigeShop', () => {
  describe('PRESTIGE_UPGRADES', () => {
    it('has 10 upgrades', () => {
      expect(PRESTIGE_UPGRADES.length).toBe(10);
    });

    it('has all required ids', () => {
      const ids = PRESTIGE_UPGRADES.map((u) => u.id);
      expect(ids).toContain('starting_power');
      expect(ids).toContain('gold_bonus');
      expect(ids).toContain('breakthrough_power');
      expect(ids).toContain('offline_efficiency');
      expect(ids).toContain('hero_mastery');
      expect(ids).toContain('milestone_boost');
      expect(ids).toContain('prestige_speed');
      expect(ids).toContain('skill_amplifier');
      expect(ids).toContain('chapter_boss_bonus');
      expect(ids).toContain('auto_upgrade_unlock');
    });

    it('starting_power cost at level 0 is 10', () => {
      const up = PRESTIGE_UPGRADES.find((u) => u.id === 'starting_power')!;
      expect(up.cost(0)).toBe(10);
    });

    it('starting_power effect at level 0 is 1', () => {
      const up = PRESTIGE_UPGRADES.find((u) => u.id === 'starting_power')!;
      expect(up.effect(0).toNumber()).toBe(1);
    });

    it('starting_power effect at level 1 is 1.5', () => {
      const up = PRESTIGE_UPGRADES.find((u) => u.id === 'starting_power')!;
      expect(up.effect(1).toNumber()).toBeCloseTo(1.5, 5);
    });
  });

  describe('buyPrestigeUpgrade', () => {
    it('returns null when upgradeId is unknown', () => {
      const state = makeState({
        prestige: { count: 0, totalPoints: 100, spentPoints: 0, upgrades: {} },
      });
      expect(buyPrestigeUpgrade('unknown_id', state)).toBeNull();
    });

    it('returns null when not enough points', () => {
      const state = makeState({
        prestige: { count: 0, totalPoints: 0, spentPoints: 0, upgrades: {} },
      });
      expect(buyPrestigeUpgrade('starting_power', state)).toBeNull();
    });

    it('returns state update when enough points', () => {
      const state = makeState({
        prestige: {
          count: 0,
          totalPoints: 100,
          spentPoints: 0,
          upgrades: {},
        },
      });
      const result = buyPrestigeUpgrade('starting_power', state);
      expect(result).not.toBeNull();
      expect(result?.prestige?.upgrades?.['starting_power']).toBe(1);
    });

    it('deducts the cost from spentPoints', () => {
      const up = PRESTIGE_UPGRADES.find((u) => u.id === 'starting_power')!;
      const cost = up.cost(0); // 10
      const state = makeState({
        prestige: {
          count: 0,
          totalPoints: 100,
          spentPoints: 0,
          upgrades: {},
        },
      });
      const result = buyPrestigeUpgrade('starting_power', state);
      expect(result?.prestige?.spentPoints).toBe(cost);
    });

    it('returns null when at maxLevel', () => {
      const up = PRESTIGE_UPGRADES.find(
        (u) => u.id === 'auto_upgrade_unlock',
      )!;
      const state = makeState({
        prestige: {
          count: 0,
          totalPoints: 999999,
          spentPoints: 0,
          upgrades: { auto_upgrade_unlock: up.maxLevel },
        },
      });
      expect(buyPrestigeUpgrade('auto_upgrade_unlock', state)).toBeNull();
    });
  });

  describe('getPrestigeUpgradeEffect', () => {
    it('returns empty object for unknown upgradeId', () => {
      expect(getPrestigeUpgradeEffect('unknown', 1)).toEqual({});
    });

    it('returns correct effect for gold_bonus at level 2', () => {
      const result = getPrestigeUpgradeEffect('gold_bonus', 2);
      expect(result['gold_bonus'].toNumber()).toBeCloseTo(
        new Decimal(1.4).pow(2).toNumber(),
        5,
      );
    });
  });
});
