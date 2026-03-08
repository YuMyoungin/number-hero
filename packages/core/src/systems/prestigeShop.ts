import Decimal from 'break_infinity.js';
import type { GameState } from '../types/index.js';

export interface PrestigeUpgradeConfig {
  id: string;
  nameKo: string;
  maxLevel: number;
  cost: (level: number) => number;
  effect: (level: number) => Decimal;
}

export const PRESTIGE_UPGRADES: PrestigeUpgradeConfig[] = [
  {
    id: 'starting_power',
    nameKo: '시작 공격력',
    maxLevel: 200,
    cost: (level) => Math.floor(10 * Math.pow(1.5, level)),
    effect: (level) => new Decimal(1.5).pow(level),
  },
  {
    id: 'gold_bonus',
    nameKo: '골드 보너스',
    maxLevel: 200,
    cost: (level) => Math.floor(8 * Math.pow(1.4, level)),
    effect: (level) => new Decimal(1.4).pow(level),
  },
  {
    id: 'breakthrough_power',
    nameKo: '한계돌파 강화',
    maxLevel: 50,
    cost: (level) => Math.floor(50 * Math.pow(2, level)),
    effect: (level) => new Decimal(2).pow(level),
  },
  {
    id: 'offline_efficiency',
    nameKo: '오프라인 효율',
    maxLevel: 20,
    cost: (level) => Math.floor(100 * Math.pow(3, level)),
    effect: (level) => new Decimal(1 + level * 0.1),
  },
  {
    id: 'hero_mastery',
    nameKo: '용사 숙련',
    maxLevel: 100,
    cost: (level) => Math.floor(20 * Math.pow(1.6, level)),
    effect: (level) => new Decimal(1.3).pow(level),
  },
  {
    id: 'milestone_boost',
    nameKo: '마일스톤 강화',
    maxLevel: 50,
    cost: (level) => Math.floor(30 * Math.pow(1.8, level)),
    effect: (level) => new Decimal(1.5).pow(level),
  },
  {
    id: 'prestige_speed',
    nameKo: '명성 속도',
    maxLevel: 100,
    cost: (level) => Math.floor(15 * Math.pow(1.5, level)),
    effect: (level) => new Decimal(0.95).pow(level),
  },
  {
    id: 'skill_amplifier',
    nameKo: '스킬 증폭',
    maxLevel: 50,
    cost: (level) => Math.floor(40 * Math.pow(2, level)),
    effect: (level) => new Decimal(2).pow(level),
  },
  {
    id: 'chapter_boss_bonus',
    nameKo: '챕터 보스 보너스',
    maxLevel: 30,
    cost: (level) => Math.floor(80 * Math.pow(2.5, level)),
    effect: (level) => new Decimal(3).pow(level),
  },
  {
    id: 'auto_upgrade_unlock',
    nameKo: '자동 강화 해금',
    maxLevel: 10,
    cost: (level) => Math.floor(500 * Math.pow(5, level)),
    effect: (level) => new Decimal(1 + level * 0.2),
  },
];

const PRESTIGE_UPGRADE_MAP: Map<string, PrestigeUpgradeConfig> = new Map(
  PRESTIGE_UPGRADES.map((u) => [u.id, u]),
);

/**
 * 명성 상점 업그레이드 구매
 * 포인트 부족 시 null 반환
 */
export function buyPrestigeUpgrade(
  upgradeId: string,
  state: GameState,
): Partial<GameState> | null {
  const config = PRESTIGE_UPGRADE_MAP.get(upgradeId);
  if (!config) return null;

  const currentLevel = state.prestige.upgrades[upgradeId] ?? 0;
  if (currentLevel >= config.maxLevel) return null;

  const cost = config.cost(currentLevel);
  const availablePoints =
    state.prestige.totalPoints - state.prestige.spentPoints;

  if (availablePoints < cost) return null;

  return {
    prestige: {
      ...state.prestige,
      spentPoints: state.prestige.spentPoints + cost,
      upgrades: {
        ...state.prestige.upgrades,
        [upgradeId]: currentLevel + 1,
      },
    },
  };
}

/**
 * 명성 업그레이드 효과 가져오기
 */
export function getPrestigeUpgradeEffect(
  upgradeId: string,
  level: number,
): Record<string, Decimal> {
  const config = PRESTIGE_UPGRADE_MAP.get(upgradeId);
  if (!config) return {};

  return {
    [upgradeId]: config.effect(level),
  };
}
