import Decimal from 'break_infinity.js';

export type AutoUpgradePriority = 'balanced' | 'attack' | 'speed' | 'gold';

export interface Settings {
  language: 'ko' | 'en';
  numberFormat: 'korean' | 'english';
  autoUpgrade: boolean;
  autoUpgradePriority?: AutoUpgradePriority;
}

export interface UpgradeState {
  attackPower: number;
  attackSpeed: number;
  goldGain: number;
}

export type UpgradeType = keyof UpgradeState;

export interface HeroState {
  unlockedIds: string[];
  activeId: string;
}

export interface MonsterState {
  id: string;
  nameKo: string;
  nameEn: string;
  emoji: string;
  maxHP: Decimal;
  currentHP: Decimal;
}

export interface CombatState {
  currentStage: number;
  highestStage: number;
  monstersKilledInStage: number;
  currentMonster: MonsterState;
  isBossFight: boolean;
}

export interface PrestigeState {
  count: number;
  totalPoints: number;
  spentPoints: number;
  upgrades: Record<string, number>;
}

export interface AchievementState {
  completed: string[];
  progress: Record<string, number>;
}

export interface StatsState {
  totalMonstersKilled: number;
  totalGoldEarned: string;
  totalPlayTimeSeconds: number;
  totalBreakthroughs: number;
  totalPrestige: number;
}

export interface ActiveBuff {
  skillId: string;
  type: 'dps_multiplier' | 'gold_multiplier';
  value: number;
  remainingSeconds: number;
}

export interface SkillState {
  unlockedIds: string[];
  cooldowns: Record<string, number>;
  activeBuffs: ActiveBuff[];
}

export interface GameState {
  saveVersion: string;
  lastSaveTime: number;
  lastActiveTime: number;
  gold: Decimal;
  settings: Settings;
  upgrades: UpgradeState;
  heroes: HeroState;
  combat: CombatState;
  prestige: PrestigeState;
  achievements: AchievementState;
  stats: StatsState;
  skills: SkillState;
}
