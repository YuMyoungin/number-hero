export interface MonsterData {
  nameKo: string;
  nameEn: string;
  emoji: string;
}

interface MonsterTheme {
  baseNameKo: string;
  bossNameKo: string;
  baseNameEn: string;
  bossNameEn: string;
  emoji: string;
  bossEmoji: string;
}

const MONSTER_THEMES: MonsterTheme[] = [
  // Stage 1-10: 슬라임 계열
  {
    baseNameKo: '슬라임',
    bossNameKo: '거대 슬라임',
    baseNameEn: 'Slime',
    bossNameEn: 'Giant Slime',
    emoji: '🟢',
    bossEmoji: '🟢',
  },
  // Stage 11-20: 고블린 계열
  {
    baseNameKo: '고블린',
    bossNameKo: '고블린 왕',
    baseNameEn: 'Goblin',
    bossNameEn: 'Goblin King',
    emoji: '👺',
    bossEmoji: '👺',
  },
  // Stage 21-30: 늑대 계열
  {
    baseNameKo: '늑대',
    bossNameKo: '대왕 늑대',
    baseNameEn: 'Wolf',
    bossNameEn: 'Alpha Wolf',
    emoji: '🐺',
    bossEmoji: '🐺',
  },
  // Stage 31-40: 오크 계열
  {
    baseNameKo: '오크',
    bossNameKo: '오크 족장',
    baseNameEn: 'Orc',
    bossNameEn: 'Orc Chieftain',
    emoji: '💪',
    bossEmoji: '💪',
  },
  // Stage 41-50: 트롤 계열
  {
    baseNameKo: '트롤',
    bossNameKo: '산 트롤',
    baseNameEn: 'Troll',
    bossNameEn: 'Mountain Troll',
    emoji: '🧌',
    bossEmoji: '🧌',
  },
  // Stage 51-60: 드래곤 계열
  {
    baseNameKo: '드래곤',
    bossNameKo: '고대 드래곤',
    baseNameEn: 'Dragon',
    bossNameEn: 'Ancient Dragon',
    emoji: '🐉',
    bossEmoji: '🐉',
  },
  // Stage 61-70: 악마 계열
  {
    baseNameKo: '악마',
    bossNameKo: '대악마',
    baseNameEn: 'Demon',
    bossNameEn: 'Archdemon',
    emoji: '😈',
    bossEmoji: '😈',
  },
  // Stage 71-80: 해골 계열
  {
    baseNameKo: '해골',
    bossNameKo: '해골 군주',
    baseNameEn: 'Skeleton',
    bossNameEn: 'Skeleton Lord',
    emoji: '💀',
    bossEmoji: '💀',
  },
  // Stage 81-90: 타이탄 계열
  {
    baseNameKo: '타이탄',
    bossNameKo: '타이탄 신',
    baseNameEn: 'Titan',
    bossNameEn: 'Titan God',
    emoji: '⚡',
    bossEmoji: '⚡',
  },
  // Stage 91-100: 신화 계열
  {
    baseNameKo: '신화 수호자',
    bossNameKo: '신화의 왕',
    baseNameEn: 'Myth Guardian',
    bossNameEn: 'Myth King',
    emoji: '🌟',
    bossEmoji: '🌟',
  },
];

// Era 2 (Stage 101-250): 왕국 ~ 마계 테마
const MONSTER_THEMES_ERA2: MonsterTheme[] = [
  // Stage 101-120: 기사 계열
  {
    baseNameKo: '철기사',
    bossNameKo: '강철 수호자',
    baseNameEn: 'Iron Knight',
    bossNameEn: 'Steel Guard',
    emoji: '⚔️',
    bossEmoji: '⚔️',
  },
  // Stage 121-140: 마법사 계열
  {
    baseNameKo: '어둠 마법사',
    bossNameKo: '대마법사',
    baseNameEn: 'Dark Mage',
    bossNameEn: 'Archmage',
    emoji: '🧙',
    bossEmoji: '🧙',
  },
  // Stage 141-160: 왕족 계열
  {
    baseNameKo: '왕실 근위대',
    bossNameKo: '어둠 왕',
    baseNameEn: 'Royal Guard',
    bossNameEn: 'Dark King',
    emoji: '👑',
    bossEmoji: '👑',
  },
  // Stage 161-180: 마계 계열
  {
    baseNameKo: '마왕 군단',
    bossNameKo: '지옥 야수',
    baseNameEn: 'Demon Lord',
    bossNameEn: 'Hell Beast',
    emoji: '😈',
    bossEmoji: '😈',
  },
  // Stage 181-200: 심연 계열
  {
    baseNameKo: '심연 보행자',
    bossNameKo: '공허의 군주',
    baseNameEn: 'Abyss Walker',
    bossNameEn: 'Void Lord',
    emoji: '🌑',
    bossEmoji: '🌑',
  },
  // Stage 201-220: 마왕 계열
  {
    baseNameKo: '그림자 군주',
    bossNameKo: '어둠 황제',
    baseNameEn: 'Shadow Monarch',
    bossNameEn: 'Dark Emperor',
    emoji: '🔮',
    bossEmoji: '🔮',
  },
  // Stage 221-240: 천계 입구 계열
  {
    baseNameKo: '천사 수호자',
    bossNameKo: '성스러운 기사',
    baseNameEn: 'Angel Guard',
    bossNameEn: 'Holy Knight',
    emoji: '✨',
    bossEmoji: '✨',
  },
  // Stage 241-250: 신화 입구 계열
  {
    baseNameKo: '신화 야수',
    bossNameKo: '전설 드래곤',
    baseNameEn: 'Mythic Beast',
    bossNameEn: 'Legend Dragon',
    emoji: '🌟',
    bossEmoji: '🌟',
  },
];

// Era 3 (Stage 251-500): 신화 ~ 천계 테마
const MONSTER_THEMES_ERA3: MonsterTheme[] = [
  // Stage 251-300: 신화 계열
  {
    baseNameKo: '고대 신',
    bossNameKo: '타이탄 왕',
    baseNameEn: 'Ancient God',
    bossNameEn: 'Titan King',
    emoji: '🏛️',
    bossEmoji: '🏛️',
  },
  // Stage 301-350: 천신 계열
  {
    baseNameKo: '천둥의 신',
    bossNameKo: '폭풍 신',
    baseNameEn: 'Thunder God',
    bossNameEn: 'Storm Deity',
    emoji: '⚡',
    bossEmoji: '⚡',
  },
  // Stage 351-400: 우주 계열
  {
    baseNameKo: '우주 공포',
    bossNameKo: '성운 야수',
    baseNameEn: 'Cosmic Horror',
    bossNameEn: 'Nebula Beast',
    emoji: '🌌',
    bossEmoji: '🌌',
  },
  // Stage 401-450: 차원 계열
  {
    baseNameKo: '차원 군주',
    bossNameKo: '공허 신',
    baseNameEn: 'Dimension Lord',
    bossNameEn: 'Void God',
    emoji: '🔯',
    bossEmoji: '🔯',
  },
  // Stage 451-500: 무한 계열
  {
    baseNameKo: '무한 야수',
    bossNameKo: '영원한 공포',
    baseNameEn: 'Infinity Beast',
    bossNameEn: 'Eternal Horror',
    emoji: '♾️',
    bossEmoji: '♾️',
  },
];

// Era 4+ (Stage 501~): 무한 반복 — 점점 강해지는 변형 이름
const ERA4_PREFIXES = ['초월', '신성', '절대', '근원', '영겁', '혼돈', '창세', '소멸', '궁극', '무한'];

function getEra4Theme(stage: number): MonsterTheme {
  // Era3의 테마를 순환하되 접두사로 tier 표시
  const era3Index = Math.floor((stage - 501) / 50) % MONSTER_THEMES_ERA3.length;
  const tierIndex = Math.floor((stage - 501) / (50 * MONSTER_THEMES_ERA3.length));
  const prefix = ERA4_PREFIXES[tierIndex % ERA4_PREFIXES.length] ?? '무한';
  const base = MONSTER_THEMES_ERA3[era3Index] ?? MONSTER_THEMES_ERA3[MONSTER_THEMES_ERA3.length - 1]!;

  return {
    baseNameKo: `${prefix} ${base.baseNameKo}`,
    bossNameKo: `${prefix} ${base.bossNameKo}`,
    baseNameEn: `${prefix} ${base.baseNameEn}`,
    bossNameEn: `${prefix} ${base.bossNameEn}`,
    emoji: base.emoji,
    bossEmoji: base.bossEmoji,
  };
}

function getThemeForStage(stage: number): MonsterTheme {
  if (stage <= 100) {
    const themeIndex = Math.min(Math.floor((stage - 1) / 10), MONSTER_THEMES.length - 1);
    return MONSTER_THEMES[themeIndex]!;
  } else if (stage <= 250) {
    const themeIndex = Math.min(Math.floor((stage - 101) / 20), MONSTER_THEMES_ERA2.length - 1);
    return MONSTER_THEMES_ERA2[themeIndex]!;
  } else if (stage <= 500) {
    const themeIndex = Math.min(Math.floor((stage - 251) / 50), MONSTER_THEMES_ERA3.length - 1);
    return MONSTER_THEMES_ERA3[themeIndex]!;
  } else {
    // Era 4+: 501~ 무한 반복
    return getEra4Theme(stage);
  }
}

export function getMonsterData(stage: number): MonsterData {
  const isBoss = stage % 10 === 0;
  const theme = getThemeForStage(stage);

  if (isBoss) {
    return {
      nameKo: theme.bossNameKo,
      nameEn: theme.bossNameEn,
      emoji: theme.bossEmoji,
    };
  }

  return {
    nameKo: theme.baseNameKo,
    nameEn: theme.baseNameEn,
    emoji: theme.emoji,
  };
}

export function isBossStage(stage: number): boolean {
  return stage % 10 === 0;
}
