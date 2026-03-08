import Decimal from 'break_infinity.js';
import type { GameState } from '../types/index.js';
import { calculateTotalDPS } from './combat.js';
import { getMonsterData, isBossStage } from '../data/monsters.js';

export interface LimitBreakEffect {
  skipStages: number;
  goldMultiplier: Decimal;
  tempDPSBoostSeconds: number;
  tempDPSBoostMultiplier: number;
}

/**
 * 한계돌파 조건: 현재 DPS >= 현재 몬스터 maxHP × 100
 */
export function checkLimitBreakCondition(state: GameState): boolean {
  const totalDPS = calculateTotalDPS(state);
  const threshold = state.combat.currentMonster.maxHP.mul(100);
  return totalDPS.gte(threshold);
}

/**
 * 한계돌파 효과 계산
 */
export function calculateLimitBreakEffect(state: GameState): LimitBreakEffect {
  const totalDPS = calculateTotalDPS(state);
  const monsterMaxHP = state.combat.currentMonster.maxHP;
  const dpsRatio = totalDPS.div(monsterMaxHP);

  const log10Ratio = Math.log10(Math.max(dpsRatio.toNumber(), 1));
  const skipStages = Math.min(Math.floor(log10Ratio * 10), 500);

  const sqrtRatio = Math.sqrt(dpsRatio.toNumber());
  const goldMultiplierValue = Math.min(sqrtRatio, 1e6);
  const goldMultiplier = new Decimal(goldMultiplierValue);

  return {
    skipStages,
    goldMultiplier,
    tempDPSBoostSeconds: 30,
    tempDPSBoostMultiplier: 5,
  };
}

/**
 * 한계돌파 실행 - GameState 변경사항 반환
 */
export function activateLimitBreak(state: GameState): Partial<GameState> {
  const effect = calculateLimitBreakEffect(state);
  const newStage = state.combat.currentStage + effect.skipStages;
  const newGold = state.gold.mul(effect.goldMultiplier);

  const monsterData = getMonsterData(newStage);
  const isBoss = isBossStage(newStage);
  const baseHP = new Decimal(10).mul(new Decimal(1.5).pow(newStage));
  const maxHP = isBoss ? baseHP.mul(10) : baseHP;

  const newHighestStage = Math.max(state.combat.highestStage, newStage);

  // Create DPS boost buff
  const dpsBoostBuff = {
    skillId: '__limit_break__',
    type: 'dps_multiplier' as const,
    value: effect.tempDPSBoostMultiplier,
    remainingSeconds: effect.tempDPSBoostSeconds,
  };

  const existingBuffs = state.skills.activeBuffs.filter(
    (b) => b.skillId !== '__limit_break__',
  );

  return {
    gold: newGold,
    combat: {
      ...state.combat,
      currentStage: newStage,
      highestStage: newHighestStage,
      monstersKilledInStage: 0,
      currentMonster: {
        id: `monster-stage-${newStage}`,
        nameKo: monsterData.nameKo,
        nameEn: monsterData.nameEn,
        emoji: monsterData.emoji,
        maxHP,
        currentHP: maxHP,
      },
      isBossFight: isBoss,
    },
    skills: {
      ...state.skills,
      activeBuffs: [...existingBuffs, dpsBoostBuff],
    },
    stats: {
      ...state.stats,
      totalBreakthroughs: state.stats.totalBreakthroughs + 1,
    },
  };
}
