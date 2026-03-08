import Decimal from 'break_infinity.js';
import type { GameState } from '../types/index.js';

export type AchievementRewardType =
  | 'gold_multiplier'
  | 'attack_multiplier'
  | 'attack_speed_bonus'
  | 'boss_gold_multiplier'
  | 'breakthrough_bonus'
  | 'none';

export interface AchievementReward {
  type: AchievementRewardType;
  value?: number;
}

export interface Achievement {
  id: string;
  nameKo: string;
  category: 'stage' | 'combat' | 'gold' | 'upgrade' | 'prestige';
  condition: (state: GameState) => boolean;
  reward: AchievementReward;
}

export const ACHIEVEMENTS: Achievement[] = [
  // Stage achievements
  {
    id: 'stage_10',
    nameKo: '스테이지 10 달성',
    category: 'stage',
    condition: (state) => state.combat.highestStage >= 10,
    reward: { type: 'gold_multiplier', value: 1.1 },
  },
  {
    id: 'stage_50',
    nameKo: '스테이지 50 달성',
    category: 'stage',
    condition: (state) => state.combat.highestStage >= 50,
    reward: { type: 'attack_multiplier', value: 1.1 },
  },
  {
    id: 'stage_100',
    nameKo: '스테이지 100 달성',
    category: 'stage',
    condition: (state) => state.combat.highestStage >= 100,
    reward: { type: 'gold_multiplier', value: 1.2 },
  },
  {
    id: 'stage_250',
    nameKo: '스테이지 250 달성',
    category: 'stage',
    condition: (state) => state.combat.highestStage >= 250,
    reward: { type: 'gold_multiplier', value: 1.3 },
  },
  {
    id: 'stage_500',
    nameKo: '스테이지 500 달성',
    category: 'stage',
    condition: (state) => state.combat.highestStage >= 500,
    reward: { type: 'attack_multiplier', value: 1.5 },
  },
  {
    id: 'stage_1000',
    nameKo: '스테이지 1000 달성',
    category: 'stage',
    condition: (state) => state.combat.highestStage >= 1000,
    reward: { type: 'gold_multiplier', value: 2.0 },
  },
  // Stage milestone bonuses (all stat)
  {
    id: 'stage_100_all',
    nameKo: '스테이지 100 전체 강화',
    category: 'stage',
    condition: (state) => state.combat.highestStage >= 100,
    reward: { type: 'attack_multiplier', value: 1.2 },
  },
  {
    id: 'stage_250_extra',
    nameKo: '스테이지 250 추가 보상',
    category: 'stage',
    condition: (state) => state.combat.highestStage >= 250,
    reward: { type: 'attack_multiplier', value: 1.1 },
  },
  {
    id: 'stage_500_extra',
    nameKo: '스테이지 500 추가 보상',
    category: 'stage',
    condition: (state) => state.combat.highestStage >= 500,
    reward: { type: 'gold_multiplier', value: 1.5 },
  },
  // Combat achievements
  {
    id: 'kill_1',
    nameKo: '첫 번째 처치',
    category: 'combat',
    condition: (state) => state.stats.totalMonstersKilled >= 1,
    reward: { type: 'none' },
  },
  {
    id: 'kill_1000',
    nameKo: '1000번 처치',
    category: 'combat',
    condition: (state) => state.stats.totalMonstersKilled >= 1000,
    reward: { type: 'attack_speed_bonus', value: 0.05 },
  },
  {
    id: 'kill_1000000',
    nameKo: '백만 처치',
    category: 'combat',
    condition: (state) => state.stats.totalMonstersKilled >= 1000000,
    reward: { type: 'attack_speed_bonus', value: 0.1 },
  },
  {
    id: 'boss_100',
    nameKo: '보스 100회 처치',
    category: 'combat',
    condition: (state) => state.combat.highestStage >= 100 * 10,
    reward: { type: 'boss_gold_multiplier', value: 1.5 },
  },
  {
    id: 'breakthrough_100',
    nameKo: '한계돌파 100회',
    category: 'combat',
    condition: (state) => state.stats.totalBreakthroughs >= 100,
    reward: { type: 'breakthrough_bonus', value: 0.2 },
  },
  // Gold achievements
  {
    id: 'gold_1k',
    nameKo: '골드 1000 보유',
    category: 'gold',
    condition: (state) => state.gold.gte(1000),
    reward: { type: 'none' },
  },
  {
    id: 'gold_1m',
    nameKo: '골드 100만 보유',
    category: 'gold',
    condition: (state) => state.gold.gte(1e6),
    reward: { type: 'gold_multiplier', value: 1.1 },
  },
  {
    id: 'gold_1b',
    nameKo: '골드 10억 보유',
    category: 'gold',
    condition: (state) => state.gold.gte(1e9),
    reward: { type: 'gold_multiplier', value: 1.1 },
  },
  {
    id: 'gold_1t',
    nameKo: '골드 1조 보유',
    category: 'gold',
    condition: (state) => state.gold.gte(1e12),
    reward: { type: 'gold_multiplier', value: 1.2 },
  },
  {
    id: 'gold_total_1e20',
    nameKo: '누적 골드 1e20',
    category: 'gold',
    condition: (state) => new Decimal(state.stats.totalGoldEarned).gte(new Decimal('1e20')),
    reward: { type: 'gold_multiplier', value: 1.5 },
  },
  // Upgrade achievements
  {
    id: 'upgrade_lv10',
    nameKo: '강화 Lv.10 달성',
    category: 'upgrade',
    condition: (state) =>
      state.upgrades.attackPower >= 10 ||
      state.upgrades.attackSpeed >= 10 ||
      state.upgrades.goldGain >= 10,
    reward: { type: 'none' },
  },
  {
    id: 'upgrade_lv100',
    nameKo: '강화 Lv.100 달성',
    category: 'upgrade',
    condition: (state) =>
      state.upgrades.attackPower >= 100 ||
      state.upgrades.attackSpeed >= 100 ||
      state.upgrades.goldGain >= 100,
    reward: { type: 'attack_multiplier', value: 1.1 },
  },
  {
    id: 'upgrade_lv1000',
    nameKo: '강화 Lv.1000 달성',
    category: 'upgrade',
    condition: (state) =>
      state.upgrades.attackPower >= 1000 ||
      state.upgrades.attackSpeed >= 1000 ||
      state.upgrades.goldGain >= 1000,
    reward: { type: 'attack_multiplier', value: 1.5 },
  },
  {
    id: 'all_upgrade_lv50',
    nameKo: '3종 강화 모두 Lv.50 달성',
    category: 'upgrade',
    condition: (state) =>
      state.upgrades.attackPower >= 50 &&
      state.upgrades.attackSpeed >= 50 &&
      state.upgrades.goldGain >= 50,
    reward: { type: 'attack_multiplier', value: 1.2 },
  },
  // Prestige achievements
  {
    id: 'prestige_first',
    nameKo: '첫 명성',
    category: 'prestige',
    condition: (state) => state.prestige.count >= 1,
    reward: { type: 'none' },
  },
  {
    id: 'prestige_10',
    nameKo: '명성 10회',
    category: 'prestige',
    condition: (state) => state.prestige.count >= 10,
    reward: { type: 'attack_multiplier', value: 1.5 },
  },
  {
    id: 'prestige_50',
    nameKo: '명성 50회',
    category: 'prestige',
    condition: (state) => state.prestige.count >= 50,
    reward: { type: 'attack_multiplier', value: 2.0 },
  },
  {
    id: 'prestige_100',
    nameKo: '명성 100회',
    category: 'prestige',
    condition: (state) => state.prestige.count >= 100,
    reward: { type: 'gold_multiplier', value: 3.0 },
  },
];

const ACHIEVEMENT_MAP: Map<string, Achievement> = new Map(
  ACHIEVEMENTS.map((a) => [a.id, a]),
);

/**
 * 새로 달성된 achievement id 목록 반환
 */
export function checkAchievements(state: GameState): string[] {
  const completed = state.achievements.completed;

  return ACHIEVEMENTS.filter((achievement) => {
    if (completed.includes(achievement.id)) return false;
    return achievement.condition(state);
  }).map((a) => a.id);
}

export interface AchievementMultipliers {
  goldMultiplier: Decimal;
  attackMultiplier: Decimal;
}

/**
 * 완료된 업적들의 배율 계산
 */
export function getAchievementMultipliers(
  completedIds: string[],
): AchievementMultipliers {
  let goldMultiplier = new Decimal(1);
  let attackMultiplier = new Decimal(1);

  for (const id of completedIds) {
    const achievement = ACHIEVEMENT_MAP.get(id);
    if (!achievement) continue;

    const reward = achievement.reward;
    if (reward.type === 'gold_multiplier' && reward.value !== undefined) {
      goldMultiplier = goldMultiplier.mul(reward.value);
    } else if (
      reward.type === 'attack_multiplier' &&
      reward.value !== undefined
    ) {
      attackMultiplier = attackMultiplier.mul(reward.value);
    }
  }

  return { goldMultiplier, attackMultiplier };
}
