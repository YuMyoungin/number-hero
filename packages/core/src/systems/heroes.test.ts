import { describe, it, expect } from 'vitest';
import type { GameState } from '../types/index.js';
import {
  HERO_DATA,
  checkHeroUnlock,
  getActiveHeroData,
  getTotalPassiveBonus,
  selectHero,
} from './heroes.js';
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

describe('heroes', () => {
  describe('HERO_DATA', () => {
    it('has 10 heroes', () => {
      expect(HERO_DATA.length).toBe(10);
    });

    it('has iron hero with start unlock condition', () => {
      const iron = HERO_DATA.find((h) => h.id === 'iron');
      expect(iron).toBeDefined();
      expect(iron?.unlockCondition).toBe('start');
    });

    it('has swift hero with stage_20 unlock condition', () => {
      const swift = HERO_DATA.find((h) => h.id === 'swift');
      expect(swift?.unlockCondition).toBe('stage_20');
    });

    it('has storm hero with stage_100 unlock condition', () => {
      const storm = HERO_DATA.find((h) => h.id === 'storm');
      expect(storm?.unlockCondition).toBe('stage_100');
    });
  });

  describe('checkHeroUnlock', () => {
    it('returns empty when all heroes already unlocked', () => {
      const state = makeState({
        heroes: {
          unlockedIds: ['iron', 'swift', 'golden', 'storm', 'ice', 'fire', 'dark', 'light', 'thunder', 'star'],
          activeId: 'iron',
        },
        combat: { ...INITIAL_STATE.combat, highestStage: 100 },
        prestige: { ...INITIAL_STATE.prestige, count: 25 },
      });
      expect(checkHeroUnlock(state)).toEqual([]);
    });

    it('returns swift when highestStage >= 20 and not yet unlocked', () => {
      const state = makeState({
        heroes: { unlockedIds: ['iron'], activeId: 'iron' },
        combat: { ...INITIAL_STATE.combat, highestStage: 20 },
      });
      const unlocked = checkHeroUnlock(state);
      expect(unlocked).toContain('swift');
    });

    it('does not return swift when highestStage < 20', () => {
      const state = makeState({
        heroes: { unlockedIds: ['iron'], activeId: 'iron' },
        combat: { ...INITIAL_STATE.combat, highestStage: 10 },
      });
      const unlocked = checkHeroUnlock(state);
      expect(unlocked).not.toContain('swift');
    });

    it('returns golden and storm at stage 100', () => {
      const state = makeState({
        heroes: { unlockedIds: ['iron', 'swift'], activeId: 'iron' },
        combat: { ...INITIAL_STATE.combat, highestStage: 100 },
      });
      const unlocked = checkHeroUnlock(state);
      expect(unlocked).toContain('golden');
      expect(unlocked).toContain('storm');
    });
  });

  describe('getActiveHeroData', () => {
    it('returns iron hero for id "iron"', () => {
      const hero = getActiveHeroData('iron');
      expect(hero.id).toBe('iron');
    });

    it('returns iron hero as fallback for unknown id', () => {
      const hero = getActiveHeroData('unknown_hero');
      expect(hero.id).toBe('iron');
    });
  });

  describe('getTotalPassiveBonus', () => {
    it('returns zeros when no heroes unlocked', () => {
      const bonus = getTotalPassiveBonus([]);
      expect(bonus.attackSpeedBonus).toBe(0);
      expect(bonus.goldBonus).toBe(0);
      expect(bonus.attackPowerBonus).toBe(0);
    });

    it('returns zeros for iron (no passive)', () => {
      const bonus = getTotalPassiveBonus(['iron']);
      expect(bonus.attackSpeedBonus).toBe(0);
      expect(bonus.goldBonus).toBe(0);
      expect(bonus.attackPowerBonus).toBe(0);
    });

    it('adds attack speed bonus from swift', () => {
      const bonus = getTotalPassiveBonus(['iron', 'swift']);
      expect(bonus.attackSpeedBonus).toBeCloseTo(0.05, 5);
    });

    it('adds gold bonus from golden', () => {
      const bonus = getTotalPassiveBonus(['iron', 'golden']);
      expect(bonus.goldBonus).toBeCloseTo(0.1, 5);
    });

    it('adds attack power bonus from storm', () => {
      const bonus = getTotalPassiveBonus(['iron', 'storm']);
      expect(bonus.attackPowerBonus).toBeCloseTo(0.15, 5);
    });

    it('accumulates all bonuses', () => {
      const bonus = getTotalPassiveBonus(['iron', 'swift', 'golden', 'storm']);
      expect(bonus.attackSpeedBonus).toBeCloseTo(0.05, 5);
      expect(bonus.goldBonus).toBeCloseTo(0.1, 5);
      expect(bonus.attackPowerBonus).toBeCloseTo(0.15, 5);
    });
  });

  describe('selectHero', () => {
    it('returns null if hero not unlocked', () => {
      const state = makeState({
        heroes: { unlockedIds: ['iron'], activeId: 'iron' },
      });
      expect(selectHero('swift', state)).toBeNull();
    });

    it('returns state update with new activeId', () => {
      const state = makeState({
        heroes: { unlockedIds: ['iron', 'swift'], activeId: 'iron' },
      });
      const result = selectHero('swift', state);
      expect(result?.heroes?.activeId).toBe('swift');
    });

    it('preserves unlockedIds when selecting hero', () => {
      const state = makeState({
        heroes: { unlockedIds: ['iron', 'swift'], activeId: 'iron' },
      });
      const result = selectHero('swift', state);
      expect(result?.heroes?.unlockedIds).toEqual(['iron', 'swift']);
    });
  });
});
