import { describe, it, expect } from 'vitest';
import Decimal from 'break_infinity.js';
import type { GameState } from '../types/index.js';
import {
  SKILL_DATA,
  checkSkillUnlock,
  activateSkill,
  tickSkillCooldowns,
  getActiveSkillMultiplier,
} from './skills.js';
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

describe('skills', () => {
  describe('SKILL_DATA', () => {
    it('has 10 skills', () => {
      expect(SKILL_DATA.length).toBe(10);
    });

    it('has power_slash with start unlock condition', () => {
      const skill = SKILL_DATA.find((s) => s.id === 'power_slash');
      expect(skill?.unlockCondition).toBe('start');
      expect(skill?.cooldown).toBe(10);
      expect(skill?.effectValue).toBe(50);
    });

    it('has battle_frenzy with stage_10 unlock condition', () => {
      const skill = SKILL_DATA.find((s) => s.id === 'battle_frenzy');
      expect(skill?.unlockCondition).toBe('stage_10');
      expect(skill?.duration).toBe(30);
    });

    it('has critical_strike with stage_50 unlock condition', () => {
      const skill = SKILL_DATA.find((s) => s.id === 'critical_strike');
      expect(skill?.unlockCondition).toBe('stage_50');
      expect(skill?.effectValue).toBe(200);
    });
  });

  describe('checkSkillUnlock', () => {
    it('returns power_slash at start', () => {
      const state = makeState({
        combat: { ...INITIAL_STATE.combat, highestStage: 1 },
      });
      const unlocked = checkSkillUnlock(state);
      expect(unlocked).toContain('power_slash');
    });

    it('does not return already unlocked skills', () => {
      const state = makeState({
        skills: { unlockedIds: ['power_slash'], cooldowns: {}, activeBuffs: [] },
        combat: { ...INITIAL_STATE.combat, highestStage: 1 },
      });
      const unlocked = checkSkillUnlock(state);
      expect(unlocked).not.toContain('power_slash');
    });

    it('returns battle_frenzy at stage 10', () => {
      const state = makeState({
        skills: { unlockedIds: ['power_slash'], cooldowns: {}, activeBuffs: [] },
        combat: { ...INITIAL_STATE.combat, highestStage: 10 },
      });
      const unlocked = checkSkillUnlock(state);
      expect(unlocked).toContain('battle_frenzy');
    });

    it('does not return gold_rush before stage 25', () => {
      const state = makeState({
        skills: { unlockedIds: ['power_slash', 'battle_frenzy'], cooldowns: {}, activeBuffs: [] },
        combat: { ...INITIAL_STATE.combat, highestStage: 20 },
      });
      const unlocked = checkSkillUnlock(state);
      expect(unlocked).not.toContain('gold_rush');
    });
  });

  describe('activateSkill', () => {
    it('returns null for unknown skill', () => {
      const state = makeState({
        skills: { unlockedIds: ['power_slash'], cooldowns: {}, activeBuffs: [] },
      });
      expect(activateSkill('unknown_skill', state)).toBeNull();
    });

    it('returns null if skill not unlocked', () => {
      const state = makeState({
        skills: { unlockedIds: [], cooldowns: {}, activeBuffs: [] },
      });
      expect(activateSkill('power_slash', state)).toBeNull();
    });

    it('returns null if on cooldown', () => {
      const state = makeState({
        skills: {
          unlockedIds: ['power_slash'],
          cooldowns: { power_slash: 5 },
          activeBuffs: [],
        },
      });
      expect(activateSkill('power_slash', state)).toBeNull();
    });

    it('returns instant damage for power_slash', () => {
      const state = makeState({
        skills: { unlockedIds: ['power_slash'], cooldowns: {}, activeBuffs: [] },
        upgrades: { attackPower: 0, attackSpeed: 0, goldGain: 0 },
      });
      const result = activateSkill('power_slash', state);
      expect(result).not.toBeNull();
      expect(result?.instantDamage).toBeDefined();
      // DPS = 1, effectValue = 50, so damage = 50
      expect(result?.instantDamage?.toNumber()).toBeCloseTo(50, 5);
      expect(result?.newCooldown).toBe(10);
    });

    it('returns buff for battle_frenzy', () => {
      const state = makeState({
        skills: { unlockedIds: ['battle_frenzy'], cooldowns: {}, activeBuffs: [] },
      });
      const result = activateSkill('battle_frenzy', state);
      expect(result?.addBuff).toBeDefined();
      expect(result?.addBuff?.type).toBe('dps_multiplier');
      expect(result?.addBuff?.value).toBe(5);
      expect(result?.addBuff?.remainingSeconds).toBe(30);
      expect(result?.newCooldown).toBe(60);
    });

    it('returns gold buff for gold_rush', () => {
      const state = makeState({
        skills: { unlockedIds: ['gold_rush'], cooldowns: {}, activeBuffs: [] },
      });
      const result = activateSkill('gold_rush', state);
      expect(result?.addBuff?.type).toBe('gold_multiplier');
      expect(result?.addBuff?.value).toBe(10);
    });
  });

  describe('tickSkillCooldowns', () => {
    it('reduces cooldowns by deltaSeconds', () => {
      const state = makeState({
        skills: {
          unlockedIds: ['power_slash'],
          cooldowns: { power_slash: 10 },
          activeBuffs: [],
        },
      });
      const newCooldowns = tickSkillCooldowns(3, state);
      expect(newCooldowns['power_slash']).toBe(7);
    });

    it('does not go below 0', () => {
      const state = makeState({
        skills: {
          unlockedIds: ['power_slash'],
          cooldowns: { power_slash: 2 },
          activeBuffs: [],
        },
      });
      const newCooldowns = tickSkillCooldowns(5, state);
      expect(newCooldowns['power_slash']).toBe(0);
    });

    it('returns empty object when no cooldowns', () => {
      const state = makeState({
        skills: { unlockedIds: [], cooldowns: {}, activeBuffs: [] },
      });
      const newCooldowns = tickSkillCooldowns(1, state);
      expect(Object.keys(newCooldowns).length).toBe(0);
    });
  });

  describe('getActiveSkillMultiplier', () => {
    it('returns 1x for both when no buffs', () => {
      const state = makeState({
        skills: { unlockedIds: [], cooldowns: {}, activeBuffs: [] },
      });
      const mult = getActiveSkillMultiplier(state);
      expect(mult.dpsMultiplier.toNumber()).toBe(1);
      expect(mult.goldMultiplier.toNumber()).toBe(1);
    });

    it('applies dps_multiplier buff', () => {
      const state = makeState({
        skills: {
          unlockedIds: [],
          cooldowns: {},
          activeBuffs: [
            {
              skillId: 'battle_frenzy',
              type: 'dps_multiplier',
              value: 5,
              remainingSeconds: 10,
            },
          ],
        },
      });
      const mult = getActiveSkillMultiplier(state);
      expect(mult.dpsMultiplier.toNumber()).toBe(5);
    });

    it('applies gold_multiplier buff', () => {
      const state = makeState({
        skills: {
          unlockedIds: [],
          cooldowns: {},
          activeBuffs: [
            {
              skillId: 'gold_rush',
              type: 'gold_multiplier',
              value: 10,
              remainingSeconds: 5,
            },
          ],
        },
      });
      const mult = getActiveSkillMultiplier(state);
      expect(mult.goldMultiplier.toNumber()).toBe(10);
    });

    it('ignores expired buffs', () => {
      const state = makeState({
        skills: {
          unlockedIds: [],
          cooldowns: {},
          activeBuffs: [
            {
              skillId: 'battle_frenzy',
              type: 'dps_multiplier',
              value: 5,
              remainingSeconds: 0,
            },
          ],
        },
      });
      const mult = getActiveSkillMultiplier(state);
      expect(mult.dpsMultiplier.toNumber()).toBe(1);
    });

    it('multiplies multiple buffs of same type', () => {
      const state = makeState({
        skills: {
          unlockedIds: [],
          cooldowns: {},
          activeBuffs: [
            {
              skillId: 'battle_frenzy',
              type: 'dps_multiplier',
              value: 5,
              remainingSeconds: 10,
            },
            {
              skillId: '__limit_break__',
              type: 'dps_multiplier',
              value: 3,
              remainingSeconds: 20,
            },
          ],
        },
      });
      const mult = getActiveSkillMultiplier(state);
      expect(mult.dpsMultiplier.toNumber()).toBe(15);
    });
  });
});
