// @numberhero/core — 게임 로직 패키지 진입점

export const CORE_VERSION = '0.0.1';

// Types
export type {
  GameState,
  Settings,
  UpgradeState,
  UpgradeType,
  HeroState,
  MonsterState,
  CombatState,
  PrestigeState,
  AchievementState,
  StatsState,
  ActiveBuff,
  SkillState,
  AutoUpgradePriority,
} from './types/index.js';

// Utils
export { formatNumber } from './utils/format.js';

// Data
export { getMonsterData, isBossStage } from './data/monsters.js';
export type { MonsterData } from './data/monsters.js';
export { getUpgradeCost, getUpgradeValue, UPGRADE_CONFIGS } from './data/upgrades.js';
export type { UpgradeConfig } from './data/upgrades.js';

// Store
export { useGameStore, INITIAL_STATE } from './store/gameStore.js';
export type { GameActions, GameStore } from './store/gameStore.js';

// Store Actions
export { canAffordUpgrade, buyUpgrade } from './store/actions/upgradeActions.js';
export { advanceStage } from './store/actions/stageActions.js';

// Persistence
export type { StorageAdapter } from './store/persistence/index.js';
export { SAVE_KEY } from './store/persistence/index.js';
export { saveGame, loadGame, createAutoSave } from './store/persistence/autoSave.js';
export { exportSave, importSave } from './store/persistence/importExport.js';

// Systems
export { calculateTotalDPS, combatTick, calculateMonsterGold } from './systems/combat.js';
export type { CombatTickResult } from './systems/combat.js';
export { calculateOfflineRewards } from './systems/offlineRewards.js';
export {
  checkLimitBreakCondition,
  calculateLimitBreakEffect,
  activateLimitBreak,
} from './systems/limitBreak.js';
export type { LimitBreakEffect } from './systems/limitBreak.js';
export {
  calculatePrestigePoints,
  getPrestigeMultiplier,
  executePrestige,
  getOptimalPrestigeMessage,
} from './systems/prestige.js';
export {
  PRESTIGE_UPGRADES,
  buyPrestigeUpgrade,
  getPrestigeUpgradeEffect,
} from './systems/prestigeShop.js';
export type { PrestigeUpgradeConfig } from './systems/prestigeShop.js';
export {
  HERO_DATA,
  checkHeroUnlock,
  getActiveHeroData,
  getTotalPassiveBonus,
  selectHero,
} from './systems/heroes.js';
export type { HeroData, HeroPassiveBonus, TotalPassiveBonus } from './systems/heroes.js';
export {
  SKILL_DATA,
  checkSkillUnlock,
  activateSkill,
  tickSkillCooldowns,
  getActiveSkillMultiplier,
} from './systems/skills.js';
export type { SkillData, ActivateSkillResult, ActiveSkillMultiplier } from './systems/skills.js';
export {
  ACHIEVEMENTS,
  checkAchievements,
  getAchievementMultipliers,
} from './systems/achievements.js';
export type { Achievement, AchievementReward, AchievementMultipliers } from './systems/achievements.js';

// Auto Upgrade
export { autoUpgradeTick } from './systems/autoUpgrade.js';

// Engine
export { GameLoop, gameLoop } from './engine/gameLoop.js';
export type { GameLoopCallback } from './engine/gameLoop.js';
