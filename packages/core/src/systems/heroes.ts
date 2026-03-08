import type { GameState } from '../types/index.js';

export interface HeroPassiveBonus {
  type: 'attack_speed' | 'gold' | 'attack_power' | 'crit_chance' | 'skill_multiplier' | 'all_attack_power' | 'all_gold' | 'all_attack_speed' | 'none';
  value?: number; // percentage as decimal, e.g. 0.05 = 5%
}

export interface HeroData {
  id: string;
  nameKo: string;
  nameEn: string;
  emojiIcon: string;
  colorHex: string;
  baseAttackPower: number;
  baseAttackSpeed: number;
  goldBonus: number;
  passiveBonus: HeroPassiveBonus;
  unlockCondition: 'start' | 'stage_20' | 'stage_50' | 'stage_100' | 'prestige_1' | 'prestige_3' | 'prestige_5' | 'prestige_10' | 'prestige_15' | 'prestige_25';
}

export const HERO_DATA: HeroData[] = [
  {
    id: 'iron',
    nameKo: '철의 용사',
    nameEn: 'Iron Hero',
    emojiIcon: '⚔️',
    colorHex: '#8B8B8B',
    baseAttackPower: 1,
    baseAttackSpeed: 1,
    goldBonus: 1,
    passiveBonus: { type: 'none' },
    unlockCondition: 'start',
  },
  {
    id: 'swift',
    nameKo: '신속의 용사',
    nameEn: 'Swift Hero',
    emojiIcon: '💨',
    colorHex: '#4FC3F7',
    baseAttackPower: 0.8,
    baseAttackSpeed: 1.5,
    goldBonus: 1,
    passiveBonus: { type: 'attack_speed', value: 0.05 },
    unlockCondition: 'stage_20',
  },
  {
    id: 'golden',
    nameKo: '황금의 용사',
    nameEn: 'Golden Hero',
    emojiIcon: '💰',
    colorHex: '#FFD700',
    baseAttackPower: 1,
    baseAttackSpeed: 0.9,
    goldBonus: 1.5,
    passiveBonus: { type: 'gold', value: 0.1 },
    unlockCondition: 'stage_50',
  },
  {
    id: 'storm',
    nameKo: '폭풍의 용사',
    nameEn: 'Storm Hero',
    emojiIcon: '⚡',
    colorHex: '#7B1FA2',
    baseAttackPower: 2,
    baseAttackSpeed: 0.8,
    goldBonus: 1,
    passiveBonus: { type: 'attack_power', value: 0.15 },
    unlockCondition: 'stage_100',
  },
  {
    id: 'ice',
    nameKo: '아이스',
    nameEn: 'Ice Hero',
    emojiIcon: '❄️',
    colorHex: '#00BFFF',
    baseAttackPower: 1.2,
    baseAttackSpeed: 1.0,
    goldBonus: 1,
    passiveBonus: { type: 'crit_chance', value: 0.05 },
    unlockCondition: 'prestige_1',
  },
  {
    id: 'fire',
    nameKo: '파이어',
    nameEn: 'Fire Hero',
    emojiIcon: '🔥',
    colorHex: '#FF4500',
    baseAttackPower: 1.5,
    baseAttackSpeed: 1.2,
    goldBonus: 1,
    passiveBonus: { type: 'skill_multiplier', value: 0.15 },
    unlockCondition: 'prestige_3',
  },
  {
    id: 'dark',
    nameKo: '다크',
    nameEn: 'Dark Hero',
    emojiIcon: '🌑',
    colorHex: '#4B0082',
    baseAttackPower: 2.0,
    baseAttackSpeed: 0.9,
    goldBonus: 1.2,
    passiveBonus: { type: 'all_attack_power', value: 0.20 },
    unlockCondition: 'prestige_5',
  },
  {
    id: 'light',
    nameKo: '라이트',
    nameEn: 'Light Hero',
    emojiIcon: '✨',
    colorHex: '#FFFFFF',
    baseAttackPower: 1.3,
    baseAttackSpeed: 1.3,
    goldBonus: 1.5,
    passiveBonus: { type: 'all_gold', value: 0.25 },
    unlockCondition: 'prestige_10',
  },
  {
    id: 'thunder',
    nameKo: '썬더',
    nameEn: 'Thunder Hero',
    emojiIcon: '⚡',
    colorHex: '#FFD700',
    baseAttackPower: 2.5,
    baseAttackSpeed: 1.4,
    goldBonus: 1,
    passiveBonus: { type: 'all_attack_speed', value: 0.20 },
    unlockCondition: 'prestige_15',
  },
  {
    id: 'star',
    nameKo: '스타',
    nameEn: 'Star Hero',
    emojiIcon: '🌟',
    colorHex: '#FF69B4',
    baseAttackPower: 3.0,
    baseAttackSpeed: 1.5,
    goldBonus: 2.0,
    passiveBonus: { type: 'all_attack_power', value: 0.30 },
    unlockCondition: 'prestige_25',
  },
];

const HERO_MAP: Map<string, HeroData> = new Map(
  HERO_DATA.map((h) => [h.id, h]),
);

function getUnlockStage(condition: HeroData['unlockCondition']): number | null {
  switch (condition) {
    case 'start':
      return 0;
    case 'stage_20':
      return 20;
    case 'stage_50':
      return 50;
    case 'stage_100':
      return 100;
    case 'prestige_1':
    case 'prestige_3':
    case 'prestige_5':
    case 'prestige_10':
    case 'prestige_15':
    case 'prestige_25':
      return null; // prestige-based unlock, handled separately
  }
}

function getRequiredPrestigeCount(condition: HeroData['unlockCondition']): number | null {
  switch (condition) {
    case 'prestige_1':
      return 1;
    case 'prestige_3':
      return 3;
    case 'prestige_5':
      return 5;
    case 'prestige_10':
      return 10;
    case 'prestige_15':
      return 15;
    case 'prestige_25':
      return 25;
    default:
      return null;
  }
}

/**
 * 새로 해금된 용사 id 목록 반환
 */
export function checkHeroUnlock(state: GameState): string[] {
  const highestStage = state.combat.highestStage;
  const prestigeCount = state.prestige.count;
  const unlockedIds = state.heroes.unlockedIds;

  return HERO_DATA.filter((hero) => {
    if (unlockedIds.includes(hero.id)) return false;
    const requiredStage = getUnlockStage(hero.unlockCondition);
    if (requiredStage !== null) {
      return highestStage >= requiredStage;
    }
    const requiredPrestige = getRequiredPrestigeCount(hero.unlockCondition);
    if (requiredPrestige !== null) {
      return prestigeCount >= requiredPrestige;
    }
    return false;
  }).map((hero) => hero.id);
}

/**
 * 용사 데이터 반환
 */
export function getActiveHeroData(heroId: string): HeroData {
  const hero = HERO_MAP.get(heroId);
  if (!hero) {
    // Return default iron hero if not found
    return HERO_DATA[0];
  }
  return hero;
}

export interface TotalPassiveBonus {
  attackSpeedBonus: number;
  goldBonus: number;
  attackPowerBonus: number;
}

/**
 * 해금된 모든 용사의 패시브 누적 합산
 */
export function getTotalPassiveBonus(unlockedIds: string[]): TotalPassiveBonus {
  let attackSpeedBonus = 0;
  let goldBonus = 0;
  let attackPowerBonus = 0;

  for (const id of unlockedIds) {
    const hero = HERO_MAP.get(id);
    if (!hero) continue;

    const passive = hero.passiveBonus;
    if (passive.type === 'attack_speed' && passive.value !== undefined) {
      attackSpeedBonus += passive.value;
    } else if (passive.type === 'gold' && passive.value !== undefined) {
      goldBonus += passive.value;
    } else if (passive.type === 'attack_power' && passive.value !== undefined) {
      attackPowerBonus += passive.value;
    }
  }

  return { attackSpeedBonus, goldBonus, attackPowerBonus };
}

/**
 * 용사 선택
 */
export function selectHero(
  heroId: string,
  state: GameState,
): Partial<GameState> | null {
  if (!state.heroes.unlockedIds.includes(heroId)) return null;

  return {
    heroes: {
      ...state.heroes,
      activeId: heroId,
    },
  };
}
