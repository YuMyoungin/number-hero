import Decimal from 'break_infinity.js';
import type { GameState, ActiveBuff } from '../types/index.js';
import { calculateTotalDPS } from './combat.js';

export interface SkillData {
  id: string;
  nameKo: string;
  cooldown: number; // seconds
  duration?: number; // seconds (if buff)
  unlockCondition: 'start' | 'stage_10' | 'stage_25' | 'stage_50' | 'stage_100' | 'unlock_3_heroes' | 'prestige_5' | 'prestige_10' | 'prestige_25';
  effectType: 'instant_damage' | 'dps_buff' | 'gold_buff' | 'offline_claim' | 'percent_hp_damage';
  effectValue: number; // multiplier
  emojiIcon?: string;
}

export const SKILL_DATA: SkillData[] = [
  {
    id: 'power_slash',
    nameKo: '파워 슬래시',
    cooldown: 10,
    unlockCondition: 'start',
    effectType: 'instant_damage',
    effectValue: 50,
  },
  {
    id: 'battle_frenzy',
    nameKo: '전투 광란',
    cooldown: 60,
    duration: 30,
    unlockCondition: 'stage_10',
    effectType: 'dps_buff',
    effectValue: 5,
  },
  {
    id: 'gold_rush',
    nameKo: '골드 러시',
    cooldown: 120,
    duration: 15,
    unlockCondition: 'stage_25',
    effectType: 'gold_buff',
    effectValue: 10,
  },
  {
    id: 'critical_strike',
    nameKo: '크리티컬 스트라이크',
    cooldown: 30,
    unlockCondition: 'stage_50',
    effectType: 'instant_damage',
    effectValue: 200,
  },
  {
    id: 'time_warp',
    nameKo: '시간 왜곡',
    cooldown: 3600,
    unlockCondition: 'stage_100',
    effectType: 'offline_claim',
    effectValue: 1, // hours
    emojiIcon: '⏰',
  },
  {
    id: 'hero_call',
    nameKo: '용사 소환',
    cooldown: 180,
    unlockCondition: 'unlock_3_heroes',
    effectType: 'instant_damage',
    effectValue: 10, // multiplier per hero (heroes × 10)
    emojiIcon: '⚡',
  },
  {
    id: 'darkness_nova',
    nameKo: '어둠 노바',
    cooldown: 45,
    unlockCondition: 'prestige_5',
    effectType: 'percent_hp_damage',
    effectValue: 0.15, // 15% of monster HP
    emojiIcon: '🌑',
  },
  {
    id: 'star_explosion',
    nameKo: '별 폭발',
    cooldown: 300,
    duration: 60,
    unlockCondition: 'prestige_10',
    effectType: 'dps_buff',
    effectValue: 3, // DPS × 3
    emojiIcon: '🌟',
  },
  {
    id: 'infinite_blade',
    nameKo: '무한검',
    cooldown: 120,
    duration: 3,
    unlockCondition: 'prestige_25',
    effectType: 'instant_damage',
    effectValue: 1000, // DPS × 1000
    emojiIcon: '♾️',
  },
  {
    id: 'prestige_echo',
    nameKo: '명성 메아리',
    cooldown: 240,
    unlockCondition: 'prestige_5',
    effectType: 'instant_damage',
    effectValue: 10, // multiplier per prestige (prestige.count × 10)
    emojiIcon: '👑',
  },
];

const SKILL_MAP: Map<string, SkillData> = new Map(
  SKILL_DATA.map((s) => [s.id, s]),
);

function getUnlockStage(condition: SkillData['unlockCondition']): number | null {
  switch (condition) {
    case 'start':
      return 0;
    case 'stage_10':
      return 10;
    case 'stage_25':
      return 25;
    case 'stage_50':
      return 50;
    case 'stage_100':
      return 100;
    case 'unlock_3_heroes':
    case 'prestige_5':
    case 'prestige_10':
    case 'prestige_25':
      return null; // special condition, handled separately
  }
}

function checkSpecialSkillCondition(condition: SkillData['unlockCondition'], state: GameState): boolean {
  switch (condition) {
    case 'unlock_3_heroes':
      return state.heroes.unlockedIds.length >= 3;
    case 'prestige_5':
      return state.prestige.count >= 5;
    case 'prestige_10':
      return state.prestige.count >= 10;
    case 'prestige_25':
      return state.prestige.count >= 25;
    default:
      return false;
  }
}

/**
 * 새로 해금된 스킬 id 목록 반환
 */
export function checkSkillUnlock(state: GameState): string[] {
  const highestStage = state.combat.highestStage;
  const unlockedIds = state.skills.unlockedIds;

  return SKILL_DATA.filter((skill) => {
    if (unlockedIds.includes(skill.id)) return false;
    const requiredStage = getUnlockStage(skill.unlockCondition);
    if (requiredStage !== null) {
      return highestStage >= requiredStage;
    }
    return checkSpecialSkillCondition(skill.unlockCondition, state);
  }).map((skill) => skill.id);
}

export interface ActivateSkillResult {
  instantDamage?: Decimal;
  addBuff?: ActiveBuff;
  newCooldown: number;
}

/**
 * 스킬 활성화
 * 쿨타임 중이면 null 반환
 */
export function activateSkill(
  skillId: string,
  state: GameState,
): ActivateSkillResult | null {
  const skill = SKILL_MAP.get(skillId);
  if (!skill) return null;

  if (!state.skills.unlockedIds.includes(skillId)) return null;

  const currentCooldown = state.skills.cooldowns[skillId] ?? 0;
  if (currentCooldown > 0) return null;

  const totalDPS = calculateTotalDPS(state);

  if (skill.effectType === 'instant_damage') {
    const instantDamage = totalDPS.mul(skill.effectValue);
    return {
      instantDamage,
      newCooldown: skill.cooldown,
    };
  }

  if (skill.effectType === 'dps_buff' && skill.duration !== undefined) {
    const buff: ActiveBuff = {
      skillId,
      type: 'dps_multiplier',
      value: skill.effectValue,
      remainingSeconds: skill.duration,
    };
    return {
      addBuff: buff,
      newCooldown: skill.cooldown,
    };
  }

  if (skill.effectType === 'gold_buff' && skill.duration !== undefined) {
    const buff: ActiveBuff = {
      skillId,
      type: 'gold_multiplier',
      value: skill.effectValue,
      remainingSeconds: skill.duration,
    };
    return {
      addBuff: buff,
      newCooldown: skill.cooldown,
    };
  }

  return null;
}

/**
 * 모든 스킬 쿨타임 감소, 새 cooldowns 반환
 */
export function tickSkillCooldowns(
  deltaSeconds: number,
  state: GameState,
): Record<string, number> {
  const newCooldowns: Record<string, number> = {};

  for (const [skillId, cooldown] of Object.entries(state.skills.cooldowns)) {
    const newCooldown = Math.max(0, cooldown - deltaSeconds);
    newCooldowns[skillId] = newCooldown;
  }

  return newCooldowns;
}

export interface ActiveSkillMultiplier {
  dpsMultiplier: Decimal;
  goldMultiplier: Decimal;
}

/**
 * 현재 활성 버프들 합산 (스킬 버프 + 한계돌파 버프 포함)
 */
export function getActiveSkillMultiplier(state: GameState): ActiveSkillMultiplier {
  let dpsMultiplier = new Decimal(1);
  let goldMultiplier = new Decimal(1);

  for (const buff of state.skills.activeBuffs) {
    if (buff.remainingSeconds > 0) {
      if (buff.type === 'dps_multiplier') {
        dpsMultiplier = dpsMultiplier.mul(buff.value);
      } else if (buff.type === 'gold_multiplier') {
        goldMultiplier = goldMultiplier.mul(buff.value);
      }
    }
  }

  return { dpsMultiplier, goldMultiplier };
}
