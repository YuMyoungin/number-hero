import { create } from 'zustand';
import { immer } from 'zustand/middleware/immer';
import Decimal from 'break_infinity.js';
import type { GameState, UpgradeType } from '../types/index.js';
import { getMonsterData, isBossStage } from '../data/monsters.js';
import { getUpgradeCost, getUpgradeValue } from '../data/upgrades.js';
import { activateLimitBreak as doActivateLimitBreak } from '../systems/limitBreak.js';
import { executePrestige as doExecutePrestige } from '../systems/prestige.js';
import { buyPrestigeUpgrade as doBuyPrestigeUpgrade } from '../systems/prestigeShop.js';
import { selectHero as doSelectHero, checkHeroUnlock } from '../systems/heroes.js';
import {
  activateSkill as doActivateSkill,
  tickSkillCooldowns,
  checkSkillUnlock,
} from '../systems/skills.js';
import { checkAchievements } from '../systems/achievements.js';

function createInitialMonster(stage: number) {
  const monsterData = getMonsterData(stage);
  const isBoss = isBossStage(stage);
  const baseHP = new Decimal(10).mul(new Decimal(1.5).pow(stage));
  const maxHP = isBoss ? baseHP.mul(10) : baseHP;

  return {
    id: `monster-stage-${stage}`,
    nameKo: monsterData.nameKo,
    nameEn: monsterData.nameEn,
    emoji: monsterData.emoji,
    maxHP,
    currentHP: maxHP,
  };
}

export const INITIAL_STATE: GameState = {
  saveVersion: '1.0.0',
  lastSaveTime: Date.now(),
  lastActiveTime: Date.now(),
  gold: new Decimal(0),
  settings: {
    language: 'ko',
    numberFormat: 'korean',
    autoUpgrade: false,
  },
  upgrades: {
    attackPower: 0,
    attackSpeed: 0,
    goldGain: 0,
  },
  heroes: {
    unlockedIds: ['iron'],
    activeId: 'iron',
  },
  skills: {
    unlockedIds: [],
    cooldowns: {},
    activeBuffs: [],
  },
  combat: {
    currentStage: 1,
    highestStage: 1,
    monstersKilledInStage: 0,
    currentMonster: createInitialMonster(1),
    isBossFight: false,
  },
  prestige: {
    count: 0,
    totalPoints: 0,
    spentPoints: 0,
    upgrades: {},
  },
  achievements: {
    completed: [],
    progress: {},
  },
  stats: {
    totalMonstersKilled: 0,
    totalGoldEarned: '0',
    totalPlayTimeSeconds: 0,
    totalBreakthroughs: 0,
    totalPrestige: 0,
  },
};

export interface GameActions {
  setGold: (gold: Decimal) => void;
  addGold: (amount: Decimal) => void;
  spendGold: (amount: Decimal) => boolean;
  setStage: (stage: number) => void;
  setCurrentMonsterHP: (hp: Decimal) => void;
  buyUpgrade: (type: UpgradeType) => void;
  canAffordUpgrade: (type: UpgradeType) => boolean;
  advanceStage: () => void;
  handleMonsterDeath: () => void;
  applyOfflineRewards: (gold: Decimal) => void;
  updateLastActiveTime: () => void;
  // Phase 2 actions
  activateLimitBreak: () => void;
  executePrestige: () => void;
  buyPrestigeUpgrade: (upgradeId: string) => void;
  selectHero: (heroId: string) => void;
  activateSkill: (skillId: string) => void;
  tickSkills: (deltaSeconds: number) => void;
  checkAndUnlockHeroes: () => void;
  checkAndUnlockSkills: () => void;
  checkAchievements: () => void;
}

export type GameStore = GameState & GameActions;

export const useGameStore = create<GameStore>()(
  immer((set, get) => ({
    ...INITIAL_STATE,

    setGold: (gold: Decimal) => {
      set((state) => {
        state.gold = gold;
      });
    },

    addGold: (amount: Decimal) => {
      set((state) => {
        state.gold = state.gold.add(amount);
      });
    },

    spendGold: (amount: Decimal): boolean => {
      const state = get();
      if (state.gold.lt(amount)) {
        return false;
      }
      set((draft) => {
        draft.gold = draft.gold.sub(amount);
      });
      return true;
    },

    setStage: (stage: number) => {
      set((state) => {
        state.combat.currentStage = stage;
        if (stage > state.combat.highestStage) {
          state.combat.highestStage = stage;
        }
        const monsterData = getMonsterData(stage);
        const isBoss = isBossStage(stage);
        const baseHP = new Decimal(10).mul(new Decimal(1.5).pow(stage));
        const maxHP = isBoss ? baseHP.mul(10) : baseHP;
        state.combat.currentMonster = {
          id: `monster-stage-${stage}`,
          nameKo: monsterData.nameKo,
          nameEn: monsterData.nameEn,
          emoji: monsterData.emoji,
          maxHP,
          currentHP: maxHP,
        };
        state.combat.isBossFight = isBoss;
        state.combat.monstersKilledInStage = 0;
      });
    },

    setCurrentMonsterHP: (hp: Decimal) => {
      set((state) => {
        state.combat.currentMonster.currentHP = hp;
      });
    },

    canAffordUpgrade: (type: UpgradeType): boolean => {
      const state = get();
      const level = state.upgrades[type];
      const cost = getUpgradeCost(type, level);
      return state.gold.gte(cost);
    },

    buyUpgrade: (type: UpgradeType) => {
      const state = get();
      const level = state.upgrades[type];
      const cost = getUpgradeCost(type, level);

      if (state.gold.lt(cost)) {
        return;
      }

      set((draft) => {
        draft.gold = draft.gold.sub(cost);
        draft.upgrades[type] = draft.upgrades[type] + 1;
      });
    },

    advanceStage: () => {
      const state = get();
      const nextStage = state.combat.currentStage + 1;
      set((draft) => {
        draft.combat.currentStage = nextStage;
        if (nextStage > draft.combat.highestStage) {
          draft.combat.highestStage = nextStage;
        }
        draft.combat.monstersKilledInStage = 0;

        const monsterData = getMonsterData(nextStage);
        const isBoss = isBossStage(nextStage);
        const baseHP = new Decimal(10).mul(new Decimal(1.5).pow(nextStage));
        const maxHP = isBoss ? baseHP.mul(10) : baseHP;
        draft.combat.currentMonster = {
          id: `monster-stage-${nextStage}`,
          nameKo: monsterData.nameKo,
          nameEn: monsterData.nameEn,
          emoji: monsterData.emoji,
          maxHP,
          currentHP: maxHP,
        };
        draft.combat.isBossFight = isBoss;
      });
    },

    handleMonsterDeath: () => {
      const state = get();
      const stage = state.combat.currentStage;
      const isBoss = state.combat.isBossFight;

      const baseGold = new Decimal(10).mul(new Decimal(1.15).pow(stage));
      const goldFromMonster = isBoss ? baseGold.mul(10) : baseGold;
      const goldGainMultiplier = getUpgradeValue('goldGain', state.upgrades.goldGain);
      const prestigeMultiplier = new Decimal(1.5).pow(state.prestige.count);
      const totalGold = goldFromMonster.mul(goldGainMultiplier).mul(prestigeMultiplier);

      const newMonstersKilled = state.combat.monstersKilledInStage + 1;
      const shouldAdvance = newMonstersKilled % 10 === 0;

      set((draft) => {
        draft.gold = draft.gold.add(totalGold);
        draft.stats.totalMonstersKilled += 1;
        const prevTotal = new Decimal(draft.stats.totalGoldEarned);
        draft.stats.totalGoldEarned = prevTotal.add(totalGold).toString();
        draft.combat.monstersKilledInStage = newMonstersKilled;

        if (shouldAdvance) {
          const nextStage = stage + 1;
          draft.combat.currentStage = nextStage;
          if (nextStage > draft.combat.highestStage) {
            draft.combat.highestStage = nextStage;
          }
          draft.combat.monstersKilledInStage = 0;

          const monsterData = getMonsterData(nextStage);
          const nextIsBoss = isBossStage(nextStage);
          const baseHP = new Decimal(10).mul(new Decimal(1.5).pow(nextStage));
          const maxHP = nextIsBoss ? baseHP.mul(10) : baseHP;
          draft.combat.currentMonster = {
            id: `monster-stage-${nextStage}`,
            nameKo: monsterData.nameKo,
            nameEn: monsterData.nameEn,
            emoji: monsterData.emoji,
            maxHP,
            currentHP: maxHP,
          };
          draft.combat.isBossFight = nextIsBoss;
        } else {
          const monsterData = getMonsterData(stage);
          const baseHP = new Decimal(10).mul(new Decimal(1.5).pow(stage));
          const maxHP = isBoss ? baseHP.mul(10) : baseHP;
          draft.combat.currentMonster = {
            id: `monster-stage-${stage}-${newMonstersKilled}`,
            nameKo: monsterData.nameKo,
            nameEn: monsterData.nameEn,
            emoji: monsterData.emoji,
            maxHP,
            currentHP: maxHP,
          };
        }
      });
    },

    applyOfflineRewards: (gold: Decimal) => {
      set((draft) => {
        draft.gold = draft.gold.add(gold);
        const prevTotal = new Decimal(draft.stats.totalGoldEarned);
        draft.stats.totalGoldEarned = prevTotal.add(gold).toString();
      });
    },

    updateLastActiveTime: () => {
      set((draft) => {
        draft.lastActiveTime = Date.now();
      });
    },

    activateLimitBreak: () => {
      const state = get();
      const changes = doActivateLimitBreak(state);
      set((draft) => {
        if (changes.gold !== undefined) draft.gold = changes.gold;
        if (changes.combat !== undefined) draft.combat = changes.combat;
        if (changes.skills !== undefined) draft.skills = changes.skills;
        if (changes.stats !== undefined) draft.stats = changes.stats;
      });
    },

    executePrestige: () => {
      const state = get();
      const changes = doExecutePrestige(state);
      set((draft) => {
        if (changes.gold !== undefined) draft.gold = changes.gold;
        if (changes.upgrades !== undefined) draft.upgrades = changes.upgrades;
        if (changes.combat !== undefined) draft.combat = changes.combat;
        if (changes.prestige !== undefined) draft.prestige = changes.prestige;
        if (changes.heroes !== undefined) draft.heroes = changes.heroes;
        if (changes.achievements !== undefined)
          draft.achievements = changes.achievements;
        if (changes.skills !== undefined) draft.skills = changes.skills;
        if (changes.stats !== undefined) draft.stats = changes.stats;
      });
    },

    buyPrestigeUpgrade: (upgradeId: string) => {
      const state = get();
      const changes = doBuyPrestigeUpgrade(upgradeId, state);
      if (changes && changes.prestige) {
        set((draft) => {
          draft.prestige = changes.prestige!;
        });
      }
    },

    selectHero: (heroId: string) => {
      const state = get();
      const changes = doSelectHero(heroId, state);
      if (changes && changes.heroes) {
        set((draft) => {
          draft.heroes = changes.heroes!;
        });
      }
    },

    activateSkill: (skillId: string) => {
      const state = get();
      const result = doActivateSkill(skillId, state);
      if (!result) return;

      set((draft) => {
        draft.skills.cooldowns[skillId] = result.newCooldown;
        if (result.addBuff) {
          // Remove old buff from same skill if any
          draft.skills.activeBuffs = draft.skills.activeBuffs.filter(
            (b) => b.skillId !== skillId,
          );
          draft.skills.activeBuffs.push(result.addBuff);
        }
        // instantDamage is handled by the combat system externally
      });
    },

    tickSkills: (deltaSeconds: number) => {
      const state = get();
      const newCooldowns = tickSkillCooldowns(deltaSeconds, state);

      set((draft) => {
        draft.skills.cooldowns = newCooldowns;
        // Tick down buff remaining times
        draft.skills.activeBuffs = draft.skills.activeBuffs
          .map((buff) => ({
            ...buff,
            remainingSeconds: Math.max(0, buff.remainingSeconds - deltaSeconds),
          }))
          .filter((buff) => buff.remainingSeconds > 0);
      });
    },

    checkAndUnlockHeroes: () => {
      const state = get();
      const newHeroIds = checkHeroUnlock(state);
      if (newHeroIds.length === 0) return;

      set((draft) => {
        for (const heroId of newHeroIds) {
          if (!draft.heroes.unlockedIds.includes(heroId)) {
            draft.heroes.unlockedIds.push(heroId);
          }
        }
      });
    },

    checkAndUnlockSkills: () => {
      const state = get();
      const newSkillIds = checkSkillUnlock(state);
      if (newSkillIds.length === 0) return;

      set((draft) => {
        for (const skillId of newSkillIds) {
          if (!draft.skills.unlockedIds.includes(skillId)) {
            draft.skills.unlockedIds.push(skillId);
          }
        }
      });
    },

    checkAchievements: () => {
      const state = get();
      const newAchievementIds = checkAchievements(state);
      if (newAchievementIds.length === 0) return;

      set((draft) => {
        for (const achievementId of newAchievementIds) {
          if (!draft.achievements.completed.includes(achievementId)) {
            draft.achievements.completed.push(achievementId);
          }
        }
      });
    },
  })),
);
