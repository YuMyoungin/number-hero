import Decimal from 'break_infinity.js';
import type { GameState } from '../types/index.js';
import { getMonsterData, isBossStage } from '../data/monsters.js';

/**
 * 명성 포인트 계산: floor( (highestStage / 10) ^ 1.5 )
 */
export function calculatePrestigePoints(highestStage: number): number {
  return Math.floor(Math.pow(highestStage / 10, 1.5));
}

/**
 * 명성 배율: 1.5^prestigeCount
 */
export function getPrestigeMultiplier(prestigeCount: number): Decimal {
  return new Decimal(1.5).pow(prestigeCount);
}

/**
 * 명성 실행 - 초기화 + 명성 포인트 획득
 */
export function executePrestige(state: GameState): Partial<GameState> {
  const earned = calculatePrestigePoints(state.combat.highestStage);
  const newCount = state.prestige.count + 1;
  const newTotalPoints = state.prestige.totalPoints + earned;

  const stage1Monster = getMonsterData(1);
  const isBoss = isBossStage(1);
  const baseHP = new Decimal(10).mul(new Decimal(1.5).pow(1));
  const maxHP = isBoss ? baseHP.mul(10) : baseHP;

  return {
    gold: new Decimal(0),
    upgrades: {
      attackPower: 0,
      attackSpeed: 0,
      goldGain: 0,
    },
    combat: {
      currentStage: 1,
      highestStage: 1,
      monstersKilledInStage: 0,
      currentMonster: {
        id: 'monster-stage-1',
        nameKo: stage1Monster.nameKo,
        nameEn: stage1Monster.nameEn,
        emoji: stage1Monster.emoji,
        maxHP,
        currentHP: maxHP,
      },
      isBossFight: false,
    },
    prestige: {
      ...state.prestige,
      count: newCount,
      totalPoints: newTotalPoints,
    },
    heroes: {
      ...state.heroes,
    },
    achievements: {
      ...state.achievements,
    },
    skills: {
      ...state.skills,
      cooldowns: {},
      activeBuffs: [],
    },
    stats: {
      ...state.stats,
      totalPrestige: state.stats.totalPrestige + 1,
    },
  };
}

/**
 * 최적 명성 시점 안내
 * 현재보다 2배 포인트 가능하면 메시지 반환
 */
export function getOptimalPrestigeMessage(state: GameState): string | null {
  const currentPoints = calculatePrestigePoints(state.combat.highestStage);
  const nextPrestigeCount = state.prestige.count + 1;

  // Find target stage where earned points >= 2x current points
  // points = floor((stage/10)^1.5)
  // 2 * currentPoints = floor((targetStage/10)^1.5)
  // targetStage = 10 * (2*currentPoints)^(2/3)
  const targetPoints = currentPoints * 2;
  const targetStage = Math.ceil(10 * Math.pow(targetPoints, 2 / 3));

  if (state.combat.highestStage >= targetStage) {
    return null; // Already at or beyond optimal point
  }

  if (currentPoints === 0) {
    return null;
  }

  const newMultiplier = new Decimal(1.5).pow(nextPrestigeCount);
  return `명성 ${nextPrestigeCount}회 달성 시 × ${newMultiplier.toFixed(2)} 배율! 스테이지 ${targetStage} 달성 시 2배 포인트 획득 가능합니다.`;
}
