# 📜 숫자 용사 (Number Hero) — 완전 게임 기획서
> **버전 1.0** | Claude Code 개발 전용 기획서  
> 이 문서 하나만으로 개발 시작부터 완료까지 가능하도록 작성됨

---

## 목차
1. [게임 개요](#1-게임-개요)
2. [기술 스택 및 아키텍처](#2-기술-스택-및-아키텍처)
3. [핵심 게임 루프](#3-핵심-게임-루프)
4. [수치 설계 (밸런스)](#4-수치-설계-밸런스)
5. [용사 시스템](#5-용사-시스템)
6. [몬스터 & 스테이지 시스템](#6-몬스터--스테이지-시스템)
7. [강화 시스템](#7-강화-시스템)
8. [한계돌파 시스템 (폭발적 성장)](#8-한계돌파-시스템-폭발적-성장)
9. [명성 시스템 (소프트 리셋)](#9-명성-시스템-소프트-리셋)
10. [스킬 & 액티브 시스템](#10-스킬--액티브-시스템)
11. [업적 시스템](#11-업적-시스템)
12. [오프라인 보상 시스템](#12-오프라인-보상-시스템)
13. [UI/UX 명세](#13-uiux-명세)
14. [저장 / 불러오기 / 내보내기 시스템](#14-저장--불러오기--내보내기-시스템)
15. [설정 & 언어 시스템](#15-설정--언어-시스템)
16. [전체 콘텐츠 목록](#16-전체-콘텐츠-목록)
17. [프로젝트 파일 구조](#17-프로젝트-파일-구조)
18. [데이터 스키마 (JSON)](#18-데이터-스키마-json)
19. [개발 우선순위 및 단계](#19-개발-우선순위-및-단계)
20. [추후 업데이트 로드맵](#20-추후-업데이트-로드맵)

---

## 1. 게임 개요

### 1.1 한 줄 소개
> 레벨 1 용사가 자동 전투로 몬스터를 처치하며 전투력을 무한히 키워 우주적 존재가 되는 방치형 RPG

### 1.2 장르 및 플랫폼
- **장르:** 방치형(Idle) / 증분(Incremental) RPG
- **플랫폼:** Android 앱 / iOS 앱 / 웹 (3개 동시 출시)
- **타겟:** 방치형 게임 경험자, RPG 익숙한 유저, 출퇴근 시간 짧게 확인하는 유저

### 1.3 핵심 감성
- **"숫자가 터진다"** — 평범한 성장 중 폭발적 점프의 쾌감
- **"기다리면 보상이 온다"** — 오프라인에서도 착실히 자라는 안도감
- **"언제든 강해질 수 있다"** — 막힘 없이 항상 다음 단계로 갈 수 있는 구조
- **복잡한 사전 지식 없음** — 슬라임 잡고 → 드래곤 잡고 → 신 잡는 직관적 RPG 문법

### 1.4 플레이 시간 목표
| 구간 | 예상 누적 플레이 시간 |
|------|----------------------|
| 튜토리얼 ~ 명성 1회 | 약 3~5시간 |
| 명성 10회 달성 | 약 20~40시간 |
| 명성 50회 달성 | 약 100~200시간 |
| 명성 100회 달성 | 약 500시간+ |
| 전설 등급 달성 | 1,000시간+ |
| (사실상 무한 콘텐츠) | ∞ |

### 1.5 주요 특징 요약
- 강화 항목은 딱 **3가지** (단순함)
- 폭발 성장 메커니즘 **"한계돌파"** (1번의 탭으로 수천 배)
- 리셋 = **"명성"** (조건 없이 언제든 가능, 명확한 배율 안내)
- 오프라인 최대 **24시간** 보상 누적
- 완료 개념 없는 **무한 스케일** 설계

---

## 2. 기술 스택 및 아키텍처

### 2.1 기술 스택 결정

```
플랫폼별 기술:
- 웹:           React (Vite) + TypeScript
- Android/iOS:  React Native + TypeScript (Expo 사용)

공유 코드:
- 게임 로직 100%: 별도 패키지 @numberhero/core (순수 TypeScript)
- React / React Native 는 이 core를 import해서 UI만 담당
```

### 2.2 모노레포 구조

```
numberhero/
├── packages/
│   ├── core/           ← 게임 로직 전체 (플랫폼 무관)
│   │   ├── src/
│   │   │   ├── engine/         게임 루프, 타이머
│   │   │   ├── systems/        각 시스템 (combat, upgrade, prestige...)
│   │   │   ├── data/           게임 데이터 상수 (몬스터, 용사 스탯 등)
│   │   │   ├── store/          상태관리 (Zustand)
│   │   │   └── utils/          숫자 포맷팅, 유틸
│   │   └── package.json
│   │
│   ├── web/            ← React 웹 앱
│   │   ├── src/
│   │   │   ├── components/
│   │   │   ├── screens/
│   │   │   └── main.tsx
│   │   └── package.json
│   │
│   └── mobile/         ← React Native (Expo) 앱
│       ├── src/
│       │   ├── components/
│       │   ├── screens/
│       │   └── App.tsx
│       └── package.json
│
├── package.json        (워크스페이스 루트)
└── turbo.json          (Turborepo 빌드 설정)
```

### 2.3 상태 관리 전략

```typescript
// @numberhero/core 에서 Zustand store를 export
// 웹과 모바일 모두 이 store를 그대로 사용

import { useGameStore } from '@numberhero/core';

// React (웹)에서도, React Native(모바일)에서도 동일한 훅 사용
const { hero, gold, stage } = useGameStore();
```

### 2.4 저장 전략

```
저장 위치:
- 웹:    localStorage (JSON 문자열)
- 앱:    AsyncStorage (React Native / Expo)

저장 방식:
- 게임 상태 변화 시 자동 저장 (5초 디바운스)
- 앱 백그라운드 전환 시 즉시 저장
- 수동 저장 버튼 존재

내보내기/가져오기:
- 게임 상태를 Base64 인코딩 문자열로 변환
- 웹: 클립보드 복사 / 텍스트 파일 다운로드
- 앱: 클립보드 복사 / 공유 시트(Share Sheet)
```

### 2.5 게임 루프 구현

```typescript
// core/src/engine/gameLoop.ts
// setInterval 기반, 백그라운드/포그라운드 처리 포함

const TICK_RATE = 100; // ms (초당 10틱)

class GameLoop {
  private lastTick: number = Date.now();
  private intervalId: ReturnType<typeof setInterval> | null = null;

  start() {
    this.intervalId = setInterval(() => {
      const now = Date.now();
      const deltaMs = now - this.lastTick;
      this.lastTick = now;
      this.tick(deltaMs / 1000); // 초 단위로 변환
    }, TICK_RATE);
  }

  tick(deltaSeconds: number) {
    // 1. 전투 처리 (데미지 계산)
    // 2. 골드 누적
    // 3. 자동 강화 처리 (있다면)
    // 4. 스킬 쿨타임 감소
    // 5. 저장 타이머 처리
  }

  // 앱이 백그라운드로 가면 호출
  onBackground() {
    this.stop();
    saveLastActiveTime(Date.now());
  }

  // 앱이 포그라운드로 돌아오면 호출
  onForeground() {
    const elapsed = Date.now() - getLastActiveTime();
    applyOfflineRewards(elapsed);
    this.start();
  }
}
```

### 2.6 숫자 처리 (BigNumber)

방치형 게임의 핵심 — 매우 큰 숫자를 다뤄야 함.

```typescript
// 자체 구현 또는 'break_infinity.js' 라이브러리 사용
// 권장: break_infinity.js (Antimatter Dimensions에서 사용, e308 이상 지원)

import Decimal from 'break_infinity.js';

// 모든 게임 수치는 Decimal 타입 사용
const damage: Decimal = new Decimal("1e500");

// 저장 시: toString() → "1e+500"
// 불러올 때: new Decimal(savedString)
```

### 2.7 의존성 목록

```json
// @numberhero/core
{
  "dependencies": {
    "zustand": "^4.x",
    "break_infinity.js": "^1.x",
    "immer": "^10.x"
  }
}

// @numberhero/web
{
  "dependencies": {
    "react": "^18.x",
    "react-dom": "^18.x",
    "@numberhero/core": "workspace:*",
    "framer-motion": "^11.x"
  }
}

// @numberhero/mobile
{
  "dependencies": {
    "expo": "~51.x",
    "react-native": "0.74.x",
    "@react-navigation/native": "^6.x",
    "@numberhero/core": "workspace:*",
    "react-native-reanimated": "^3.x",
    "@react-native-async-storage/async-storage": "^1.x"
  }
}
```

---

## 3. 핵심 게임 루프

### 3.1 1분 루프 (가장 기본)

```
[용사 자동 전투]
    ↓
[몬스터 피 감소]
    ↓
[몬스터 처치 → 골드 획득]
    ↓
[골드로 강화 구매] ← 플레이어 탭
    ↓
[전투력 상승 → 더 빨리 처치]
    ↓
[더 많은 골드]
    (반복)
```

### 3.2 10분 루프

```
[스테이지 x → 보스 등장]
    ↓
[보스 처치 → 다음 스테이지]
    ↓
[새 몬스터 등장, 골드 배율 증가]
    ↓
[강화 필요량 증가 → 더 강해져야 함]
    ↓
[새 용사 해금 or 새 스킬 해금]
```

### 3.3 1시간 루프

```
[특정 스테이지 도달]
    ↓
[한계돌파 조건 충족 확인]
    ↓
[한계돌파 발동 → 수백~수천 배 점프]
    ↓
[새 구간 진입, 새 몬스터 세계관 등장]
```

### 3.4 하루/주간 루프

```
[오프라인 수령 → 골드 누적]
    ↓
[명성 포인트 확인]
    ↓
["지금 명성 리셋하면 X배 빨라집니다" 안내]
    ↓
[명성 리셋 → 영구 강화 선택]
    ↓
[더 빠르게 성장하는 새 회차 시작]
```

### 3.5 전투 계산 공식

```typescript
// 1틱(0.1초)마다 실행
function combatTick(deltaSeconds: number, state: GameState): GameState {
  const totalDPS = calculateTotalDPS(state); // DPS = Damage Per Second
  const damageThisTick = totalDPS.mul(deltaSeconds);
  
  const newMonsterHP = state.currentMonster.hp.sub(damageThisTick);
  
  if (newMonsterHP.lte(0)) {
    return handleMonsterDeath(state); // 골드 지급, 다음 몬스터
  }
  
  return { ...state, currentMonster: { ...state.currentMonster, hp: newMonsterHP } };
}

function calculateTotalDPS(state: GameState): Decimal {
  // 기본 공격력 × 공격속도 × 각종 배율
  const heroBaseDPS = state.upgrades.attackPower.value
    .mul(state.upgrades.attackSpeed.value);
  
  // 명성 보너스 적용
  const prestigeMultiplier = getPrestigeMultiplier(state.prestige.count);
  
  // 스킬 버프 적용 (임시)
  const skillMultiplier = getActiveSkillMultiplier(state.skills);
  
  return heroBaseDPS.mul(prestigeMultiplier).mul(skillMultiplier);
}
```

---

## 4. 수치 설계 (밸런스)

### 4.1 스케일 전체 구조

게임 전체를 "구간(Era)"으로 구분. 각 구간은 약 10~20시간 플레이에 해당.

| 구간 | 스테이지 범위 | 세계관 테마 | 전투력 스케일 |
|------|-------------|------------|-------------|
| Era 1 | 1 ~ 100 | 마을 ~ 던전 | 1 ~ 1e6 |
| Era 2 | 101 ~ 250 | 왕국 ~ 마계 | 1e6 ~ 1e15 |
| Era 3 | 251 ~ 500 | 신화 ~ 천계 | 1e15 ~ 1e30 |
| Era 4 | 501 ~ 1000 | 우주 ~ 차원 | 1e30 ~ 1e60 |
| Era 5 | 1001 ~ 2000 | 시간 ~ 개념 | 1e60 ~ 1e120 |
| Era 6 | 2001 ~ 5000 | 존재 ~ 무한 | 1e120 ~ 1e300 |
| Era 7+ | 5001 ~ ∞ | 무한 초월 | 1e300 ~ ∞ |

### 4.2 골드 스케일

```
기본 공식:
몬스터 골드 = 해당 스테이지 몬스터 HP × 0.1

보스 골드 = 일반 몬스터 골드 × 10

스테이지 골드 계수 (stage_gold_coefficient):
- 스테이지 N의 기본 골드 = 10 × (1.15 ^ N)

예시:
- 스테이지 1:   10 골드
- 스테이지 10:  40 골드
- 스테이지 50:  1,083 골드
- 스테이지 100: 117,391 골드
- 스테이지 500: 약 3.5e30 골드 (자동 표기: 3.5No)
```

### 4.3 강화 비용 스케일

```
강화 종류: 공격력 / 공격속도 / 골드획득량 (3종류만)

강화 비용 공식:
cost(level) = base_cost × (cost_multiplier ^ level)

공격력 강화:
- base_cost = 10
- cost_multiplier = 1.07
- 효과: 매 레벨 공격력 +15%

공격속도 강화:
- base_cost = 25
- cost_multiplier = 1.08
- 효과: 매 레벨 공격속도 +10%

골드획득량 강화:
- base_cost = 15
- cost_multiplier = 1.075
- 효과: 매 레벨 골드획득량 +12%

강화 레벨별 비용 예시 (공격력):
- Lv1:  10
- Lv10: 20
- Lv50: 294
- Lv100: 8,676
- Lv500: 약 4e15
- Lv1000: 약 1.7e31
```

### 4.4 몬스터 HP 스케일

```
몬스터 HP 공식:
hp(stage) = 10 × (1.5 ^ stage)

구체적 수치:
- Stage 1:   10 HP
- Stage 10:  576 HP
- Stage 50:  약 6.4e9 HP
- Stage 100: 약 4e17 HP
- Stage 200: 약 1.6e34 HP
- Stage 500: 약 3.6e87 HP
- Stage 1000: 약 1.3e175 HP

보스 HP = 일반 몬스터 HP × 10
(보스는 10스테이지마다 등장)
```

### 4.5 시간 밸런스 목표

```
각 스테이지에서 체류 시간 목표: 약 30초 ~ 3분

초반 (스테이지 1~20): 
  - 몬스터 처치 시간: 2~5초
  - 빠른 성취감 제공

중반 (스테이지 21~200):
  - 몬스터 처치 시간: 5~30초
  - 강화 구매 패턴 형성

후반 (스테이지 201~500):
  - 몬스터 처치 시간: 30초~2분
  - 오프라인 플레이 메인

명성 직전:
  - 명성 없이는 진행 불가한 "벽" 의도적 설계
  - 명성 안내 팝업 표시
```

### 4.6 DPS vs Stage 균형

```
목표: 플레이어가 현재 스테이지를 자동으로 클리어하려면
      DPS가 몬스터 HP의 약 1/30 이상이어야 함 (30초 내 처치)

벽(Wall) 설계:
- 매 50스테이지마다 HP 배율이 갑자기 2배 증가 → "벽" 느낌
- 이때 한계돌파 또는 명성이 자연스럽게 유도됨

수식:
required_dps(stage) = hp(stage) / 30
→ 이 DPS에 도달하려면 현재 강화 레벨이 얼마나 필요한지 역산 가능
```

---

## 5. 용사 시스템

### 5.1 개요

용사는 게임의 주인공. 총 **15명의 용사**가 있으며, 게임 진행에 따라 순서대로 해금됨. 각 용사는 스탯 특성이 다르며, **해금되면 기존 용사에 누적 버프**를 제공함 (교체가 아닌 누적).

### 5.2 용사 해금 조건

| 용사 번호 | 이름 | 해금 조건 | 특성 |
|----------|------|----------|------|
| 1 | 아이언 (Iron) | 게임 시작 | 기본형 (균형) |
| 2 | 스위프트 (Swift) | 스테이지 20 도달 | 공격속도 특화 |
| 3 | 골든 (Golden) | 스테이지 50 도달 | 골드 특화 |
| 4 | 스톰 (Storm) | 스테이지 100 도달 | 공격력 특화 |
| 5 | 아이스 (Ice) | 명성 1회 | 크리티컬 확률 |
| 6 | 파이어 (Fire) | 명성 3회 | 스킬 강화 |
| 7 | 다크 (Dark) | 명성 5회 | 암흑 피해 |
| 8 | 라이트 (Light) | 명성 10회 | 회복 기반 |
| 9 | 썬더 (Thunder) | 명성 15회 | 체인 공격 |
| 10 | 스타 (Star) | 명성 25회 | 별 폭발 |
| 11 | 보이드 (Void) | 명성 40회 | 무효화 |
| 12 | 타임 (Time) | 명성 60회 | 시간 왜곡 |
| 13 | 스페이스 (Space) | 명성 80회 | 차원 공격 |
| 14 | 인피니티 (Infinity) | 명성 100회 | 무한 증폭 |
| 15 | 제로 (Zero) | 숨겨진 조건* | 특수 |

*제로 해금 조건: 명성 100회 + 전체 업적 90% 달성

### 5.3 용사별 기본 스탯

```typescript
interface HeroData {
  id: string;
  nameKo: string;
  nameEn: string;
  baseAttackPower: Decimal;  // 기본 공격력
  baseAttackSpeed: Decimal;  // 기본 공격속도 (초당 횟수)
  goldBonus: Decimal;        // 골드 획득 배율 (1.0 = 기본)
  passiveBonus: PassiveBonus; // 해금 시 전체에 적용되는 패시브
  unlockCondition: string;
  emojiIcon: string;         // 간단한 이모지 아이콘 (초기 디자인)
  colorHex: string;          // 테마 색상
}

const HEROES: HeroData[] = [
  {
    id: "iron",
    nameKo: "아이언",
    nameEn: "Iron",
    baseAttackPower: new Decimal(1),
    baseAttackSpeed: new Decimal(1),
    goldBonus: new Decimal(1),
    passiveBonus: { type: "none" },
    unlockCondition: "start",
    emojiIcon: "⚔️",
    colorHex: "#888888"
  },
  {
    id: "swift",
    nameKo: "스위프트",
    nameEn: "Swift",
    baseAttackPower: new Decimal(0.8),
    baseAttackSpeed: new Decimal(1.5),
    goldBonus: new Decimal(1),
    passiveBonus: { type: "all_attack_speed", value: 0.05 }, // 전체 공속 +5%
    unlockCondition: "stage_20",
    emojiIcon: "🏃",
    colorHex: "#00BFFF"
  },
  {
    id: "golden",
    nameKo: "골든",
    nameEn: "Golden",
    baseAttackPower: new Decimal(1),
    baseAttackSpeed: new Decimal(0.9),
    goldBonus: new Decimal(1.5),
    passiveBonus: { type: "all_gold", value: 0.10 }, // 전체 골드 +10%
    unlockCondition: "stage_50",
    emojiIcon: "💰",
    colorHex: "#FFD700"
  },
  {
    id: "storm",
    nameKo: "스톰",
    nameEn: "Storm",
    baseAttackPower: new Decimal(2),
    baseAttackSpeed: new Decimal(0.8),
    goldBonus: new Decimal(1),
    passiveBonus: { type: "all_attack_power", value: 0.15 }, // 전체 공격력 +15%
    unlockCondition: "stage_100",
    emojiIcon: "⚡",
    colorHex: "#9400D3"
  },
  // ... (5~15번 용사는 유사 구조로 계속)
];
```

### 5.4 용사 누적 패시브 계산

```typescript
// 해금된 모든 용사의 패시브가 누적 합산됨
function calculateHeroPassiveMultiplier(
  unlockedHeroes: string[], 
  type: PassiveType
): Decimal {
  let totalBonus = new Decimal(1);
  
  for (const heroId of unlockedHeroes) {
    const hero = HEROES.find(h => h.id === heroId);
    if (hero?.passiveBonus.type === type) {
      totalBonus = totalBonus.mul(1 + hero.passiveBonus.value);
    }
  }
  
  return totalBonus;
}
```

### 5.5 현재 용사 (Active Hero)

```
플레이어는 해금된 용사 중 1명을 "현재 용사"로 선택.
현재 용사의 스탯이 전투에 직접 적용됨.
나머지 해금 용사는 패시브 버프만 제공.

UI: 용사 선택 화면에서 현재 용사 변경 가능
```

---

## 6. 몬스터 & 스테이지 시스템

### 6.1 스테이지 구조

```
스테이지 N:
  - 일반 몬스터 10마리 처치 → 미니보스 1마리
  - 미니보스 처치 → 다음 스테이지
  - 10스테이지마다 → 대보스 등장 (더 강하고 골드 10배)
  - 100스테이지마다 → 챕터 보스 (골드 100배, 특수 연출)
```

### 6.2 몬스터 테마 (세계관별)

#### Era 1: 마을 ~ 던전 (Stage 1~100)

| 스테이지 구간 | 몬스터 이름 | 이모지 | 특징 |
|-------------|-----------|-------|------|
| 1~10 | 슬라임 | 🟢 | 가장 약한 적 |
| 11~20 | 고블린 | 👺 | 조금 더 강함 |
| 21~30 | 해골 전사 | 💀 | 뼈로 만든 검 |
| 31~40 | 오크 | 🟫 | 근육질 |
| 41~50 | 석상 | 🗿 | 단단한 방어 |
| 51~60 | 트롤 | 🧌 | 재생 능력 |
| 61~70 | 마법사 | 🧙 | 원거리 공격 |
| 71~80 | 그렘린 | 😈 | 빠른 이동 |
| 81~90 | 가고일 | 🦇 | 날아다님 |
| 91~100 | 던전 수호자 (챕터 보스) | 🏰 | 강력한 보스 |

#### Era 2: 왕국 ~ 마계 (Stage 101~250)

| 스테이지 구간 | 몬스터 이름 | 이모지 |
|-------------|-----------|-------|
| 101~120 | 기사 | ⚔️ |
| 121~140 | 어쌔신 | 🗡️ |
| 141~160 | 위자드 | 🔮 |
| 161~180 | 악마 | 😈 |
| 181~200 | 마계 영주 | 👿 |
| 201~220 | 서큐버스 | 🌙 |
| 221~240 | 발로그 | 🔥 |
| 241~250 | 마계왕 (챕터 보스) | 👑 |

#### Era 3: 신화 ~ 천계 (Stage 251~500)

| 스테이지 구간 | 몬스터 이름 | 이모지 |
|-------------|-----------|-------|
| 251~280 | 켄타우로스 | 🐴 |
| 281~310 | 미노타우로스 | 🐂 |
| 311~340 | 메두사 | 🐍 |
| 341~370 | 그리핀 | 🦅 |
| 371~400 | 드래곤 | 🐲 |
| 401~430 | 천사 (타락) | 👼 |
| 431~460 | 신화 거인 | 🗻 |
| 461~490 | 올림포스 수호자 | ⚡ |
| 491~500 | 제우스 (챕터 보스) | 🌩️ |

#### Era 4: 우주 ~ 차원 (Stage 501~1000)

| 스테이지 구간 | 몬스터 이름 | 이모지 |
|-------------|-----------|-------|
| 501~550 | 외계인 정찰대 | 👽 |
| 551~600 | 우주 해적 | 🏴‍☠️ |
| 601~650 | 안드로이드 | 🤖 |
| 651~700 | 블랙홀 수호자 | ⚫ |
| 701~750 | 은하 제국군 | 🌌 |
| 751~800 | 차원 균열 | 🌀 |
| 801~850 | 시공간 포식자 | 🕳️ |
| 851~900 | 다크매터 | 🌑 |
| 901~950 | 우주 군주 | 🌠 |
| 951~1000 | 우주의 끝 (챕터 보스) | 💫 |

#### Era 5: 시간 ~ 개념 (Stage 1001~2000)

| 스테이지 구간 | 몬스터 이름 | 이모지 |
|-------------|-----------|-------|
| 1001~1100 | 시간 왜곡체 | ⏰ |
| 1101~1200 | 기억의 파편 | 💭 |
| 1201~1300 | 꿈의 실체 | 💤 |
| 1301~1400 | 공포의 화신 | 😱 |
| 1401~1500 | 욕망의 형체 | 💀 |
| 1501~1600 | 죽음의 개념 | ☠️ |
| 1601~1700 | 영원의 수호자 | ♾️ |
| 1701~1800 | 허무의 군주 | 🫥 |
| 1801~1900 | 개념의 파괴자 | 🌪️ |
| 1901~2000 | 시간의 신 (챕터 보스) | ⌛ |

#### Era 6~7: 존재 ~ 무한 (Stage 2001~)

```
Era 6 (2001~5000):
  - 존재의 형체들
  - 현실 왜곡자들
  - 무한의 군주들
  - 이모지 없음 → 추상적 기하학 도형으로 표현 (SVG 애니메이션)

Era 7 (5001~):
  - 무한 루프 패턴 (같은 테마가 더 강하게 반복)
  - 매 1000스테이지마다 새로운 접미사 추가 (예: "초월한 슬라임")
```

### 6.3 보스 처치 보상

```typescript
interface BossReward {
  stageType: "mini" | "major" | "chapter";
  goldMultiplier: number;       // 일반 몬스터 대비
  specialDrop?: string;         // 특수 아이템 ID
  stageUnlock?: string;         // 새 콘텐츠 해금
}

const BOSS_REWARDS: Record<string, BossReward> = {
  mini: { stageType: "mini", goldMultiplier: 5 },
  major: { stageType: "major", goldMultiplier: 10 },
  chapter: { 
    stageType: "chapter", 
    goldMultiplier: 100,
    specialDrop: "prestige_gem",  // 명성 젬 추가 지급
  }
};
```

---

## 7. 강화 시스템

### 7.1 기본 강화 3종

플레이어가 직접 조작하는 핵심 요소. **딱 3가지**만으로 단순함 유지.

```
┌─────────────────────────────────────────────┐
│  ⚔️  공격력 강화    [현재 Lv.34]    [+1] 버튼  │
│     효과: 초당 데미지 +15%/레벨             │
│     다음 레벨 비용: 247 골드               │
├─────────────────────────────────────────────┤
│  🌪️  공격속도 강화  [현재 Lv.21]    [+1] 버튼  │
│     효과: 공격 횟수 +10%/레벨             │
│     다음 레벨 비용: 183 골드               │
├─────────────────────────────────────────────┤
│  💰  골드 강화      [현재 Lv.18]    [+1] 버튼  │
│     효과: 골드 획득 +12%/레벨             │
│     다음 레벨 비용: 134 골드               │
└─────────────────────────────────────────────┘
```

### 7.2 강화 배수 버튼

```
버튼 옵션: [×1] [×10] [×100] [MAX]

MAX: 현재 보유 골드로 살 수 있는 최대 레벨까지 한 번에 구매
```

### 7.3 강화 효과 누적 공식

```typescript
// 강화 레벨 N일 때 총 배율
function getUpgradeMultiplier(level: number, perLevelBonus: number): Decimal {
  // (1 + perLevelBonus) ^ level
  return new Decimal(1 + perLevelBonus).pow(level);
}

// 공격력 강화 Lv.100: (1.15)^100 = 약 1,174배
// 공격속도 강화 Lv.100: (1.10)^100 = 약 13,781배 (속도는 더 강함)
// 골드 강화 Lv.100: (1.12)^100 = 약 83,522배
```

### 7.4 밀스톤 강화 (Milestone)

특정 강화 레벨 도달 시 추가 보너스 지급.

```typescript
const UPGRADE_MILESTONES = {
  attackPower: [
    { level: 25,   bonus: "전체 DPS ×2" },
    { level: 50,   bonus: "전체 DPS ×3" },
    { level: 100,  bonus: "전체 DPS ×5" },
    { level: 200,  bonus: "전체 DPS ×10" },
    { level: 500,  bonus: "전체 DPS ×50" },
    { level: 1000, bonus: "전체 DPS ×100" },
    // 이후 500레벨마다 ×100 추가
  ],
  attackSpeed: [
    { level: 25,   bonus: "공속 상한 해제 ×1" },
    { level: 50,   bonus: "전체 공속 ×2" },
    { level: 100,  bonus: "전체 공속 ×5" },
    // ...
  ],
  goldGain: [
    { level: 25,   bonus: "보스 골드 ×2" },
    { level: 50,   bonus: "전체 골드 ×3" },
    // ...
  ]
};
```

### 7.5 자동 강화 기능 (후반 해금)

```
명성 20회 이후 "자동 강화" 기능 해금:
- 골드의 X%(설정 가능 10~90%)를 자동으로 강화에 사용
- 3종 강화 중 하나를 우선순위 설정 가능
- 또는 "균등 분배" 옵션
```

---

## 8. 한계돌파 시스템 (폭발적 성장)

### 8.1 개요

> "폭발"의 핵심 메커니즘. Shark Incremental의 상어 먹기 같은 쾌감.  
> 조건 충족 시 단 **1~3번의 탭**으로 수십 ~ 수천 배 성장.

### 8.2 한계돌파 조건

```
한계돌파 가능 조건:
- 현재 DPS가 현재 스테이지 몬스터 HP의 100배 이상

→ 즉, "현재 스테이지가 너무 쉬워졌을 때" 발동 가능

UI: 조건 충족 시 메인 화면에 빛나는 [한계돌파!] 버튼 표시
```

### 8.3 한계돌파 효과

```typescript
interface BreakthroughEffect {
  skipStages: number;       // 즉시 건너뛸 스테이지 수
  goldMultiplier: Decimal;  // 보유 골드에 곱하는 배율
  tempDPSBoost: Decimal;    // 30초 동안 DPS 부스트
}

function calculateBreakthrough(state: GameState): BreakthroughEffect {
  const dpsRatio = state.currentDPS.div(state.currentMonster.maxHP);
  // DPS가 HP의 100배면 10스테이지 스킵
  // DPS가 HP의 1000배면 30스테이지 스킵
  // DPS가 HP의 1e6배면 100스테이지 스킵
  
  const skipStages = Math.floor(Math.log10(dpsRatio.toNumber()) * 10);
  const goldMultiplier = dpsRatio.sqrt(); // DPS 비율의 제곱근
  
  return {
    skipStages: Math.min(skipStages, 500), // 최대 500스테이지
    goldMultiplier,
    tempDPSBoost: new Decimal(5) // 30초간 ×5
  };
}
```

### 8.4 한계돌파 연출 (중요!)

```
한계돌파 발동 시 연출 순서:
1. 화면 전체 플래시 효과 (흰색 → 용사 테마 색)
2. 숫자 카운터 애니메이션 (현재 스테이지 → 목표 스테이지 빠르게 올라감)
3. 처치된 몬스터들이 화면에서 폭발하는 파티클
4. 골드 숫자가 급격히 증가하는 +금액 텍스트 연속 출력
5. "한계돌파! +XX 스테이지!" 팝업 텍스트
6. 30초 타이머 버프 아이콘 표시

→ 최대 3초 내 연출 완료 (너무 길면 방해됨)
```

### 8.5 한계돌파 충전 시스템

```
한계돌파는 충전제가 아니라 "조건 기반" — 항상 조건만 맞으면 사용 가능.
단, 연속 사용은 "재사용 대기시간" 없음.

BUT: 한계돌파 직후 DPS 비율이 다시 낮아지므로 자연스럽게 텀이 생김.
```

### 8.6 한계돌파 레벨업 (한계돌파 자체도 강화 가능)

```
"한계돌파 마스터리" 강화 (명성 포인트로 구매):
- 마스터리 Lv.1: 한계돌파 스킵 스테이지 +10%
- 마스터리 Lv.2: 한계돌파 골드 배율 +20%
- 마스터리 Lv.3: 한계돌파 DPS 부스트 시간 +15초
- 마스터리 Lv.4: 한계돌파 조건 완화 (100배 → 80배)
- 마스터리 Lv.5: 한계돌파 시 보너스 명성 젬 획득
```

---

## 9. 명성 시스템 (소프트 리셋)

### 9.1 개요

> Clicker Heroes의 "환생"을 더 단순하고 명확하게 개선한 시스템.  
> **언제든 할 수 있고, 효과가 명확하게 안내됨.**

### 9.2 명성 발동 조건

```
조건: 없음. 언제든 명성 가능.

단, UI에서 "지금 명성하면 X를 얻습니다. 현재 최적 시점은 Y입니다" 라고 안내.

최적 시점 기준: 명성 포인트가 현재의 2배 이상 될 때
→ "지금보다 2배 더 모으면 더 효율적입니다" 텍스트 표시
```

### 9.3 명성 보상: 명성 포인트

```
명성 포인트 계산:
prestige_points = floor( (highest_stage_reached / 10) ^ 1.5 )

예시:
- 스테이지 100 도달 후 명성: floor((100/10)^1.5) = floor(31.6) = 31 포인트
- 스테이지 200 도달 후 명성: floor((200/10)^1.5) = floor(178) = 178 포인트
- 스테이지 500 도달 후 명성: floor((500/10)^1.5) = floor(1,118) = 1,118 포인트

누적 명성 포인트: 리셋 없이 계속 누적됨
```

### 9.4 명성 리셋 시 초기화되는 것 / 유지되는 것

```
초기화:
- 현재 스테이지 (1로 리셋)
- 강화 레벨 (0으로 리셋)
- 현재 보유 골드 (0으로 리셋)
- 한계돌파 횟수

유지:
- 총 명성 횟수
- 누적 명성 포인트
- 해금된 용사
- 명성 상점에서 구매한 영구 강화
- 업적 달성 내역
- 한계돌파 마스터리 레벨
- 총 플레이 시간
```

### 9.5 명성 상점

명성 포인트를 소비해 영구 강화를 구매. **명성 상점이 게임의 가장 큰 성장 엔진**.

```typescript
interface PrestigeUpgrade {
  id: string;
  nameKo: string;
  description: string;
  maxLevel: number;
  cost: (level: number) => number; // 레벨당 비용 (명성 포인트)
  effect: (level: number) => Record<string, Decimal>;
}

const PRESTIGE_UPGRADES: PrestigeUpgrade[] = [
  {
    id: "starting_power",
    nameKo: "시작 전투력",
    description: "명성 후 시작 공격력 배율",
    maxLevel: 200,
    cost: (lv) => Math.floor(10 * Math.pow(1.5, lv)),
    effect: (lv) => ({ attackPowerMultiplier: new Decimal(1.5).pow(lv) })
  },
  {
    id: "gold_bonus",
    nameKo: "골드 수확량",
    description: "전체 골드 획득량 영구 배율",
    maxLevel: 200,
    cost: (lv) => Math.floor(8 * Math.pow(1.4, lv)),
    effect: (lv) => ({ goldMultiplier: new Decimal(1.4).pow(lv) })
  },
  {
    id: "breakthrough_power",
    nameKo: "한계돌파 강화",
    description: "한계돌파 효과 강화",
    maxLevel: 50,
    cost: (lv) => Math.floor(50 * Math.pow(2, lv)),
    effect: (lv) => ({ breakthroughMultiplier: new Decimal(2).pow(lv) })
  },
  {
    id: "offline_efficiency",
    nameKo: "오프라인 효율",
    description: "오프라인 보상 배율 증가",
    maxLevel: 20,
    cost: (lv) => Math.floor(100 * Math.pow(3, lv)),
    effect: (lv) => ({ offlineMultiplier: new Decimal(1 + lv * 0.1) })
  },
  {
    id: "hero_mastery",
    nameKo: "용사 마스터리",
    description: "모든 용사 기본 스탯 배율",
    maxLevel: 100,
    cost: (lv) => Math.floor(20 * Math.pow(1.6, lv)),
    effect: (lv) => ({ heroStatMultiplier: new Decimal(1.3).pow(lv) })
  },
  {
    id: "milestone_boost",
    nameKo: "마일스톤 증폭",
    description: "강화 마일스톤 보너스 배율",
    maxLevel: 50,
    cost: (lv) => Math.floor(30 * Math.pow(1.8, lv)),
    effect: (lv) => ({ milestoneMultiplier: new Decimal(1.5).pow(lv) })
  },
  {
    id: "prestige_speed",
    nameKo: "재기의 속도",
    description: "명성 후 초반 강화 비용 감소",
    maxLevel: 100,
    cost: (lv) => Math.floor(15 * Math.pow(1.5, lv)),
    effect: (lv) => ({ upgradeCostReduction: new Decimal(0.95).pow(lv) })
  },
  {
    id: "skill_amplifier",
    nameKo: "스킬 증폭",
    description: "액티브 스킬 효과 배율",
    maxLevel: 50,
    cost: (lv) => Math.floor(40 * Math.pow(2, lv)),
    effect: (lv) => ({ skillMultiplier: new Decimal(2).pow(lv) })
  },
  {
    id: "chapter_boss_bonus",
    nameKo: "챕터 보스 약점",
    description: "챕터 보스 골드 보너스 배율",
    maxLevel: 30,
    cost: (lv) => Math.floor(80 * Math.pow(2.5, lv)),
    effect: (lv) => ({ chapterBossGoldMultiplier: new Decimal(3).pow(lv) })
  },
  {
    id: "auto_upgrade_unlock",
    nameKo: "자동 강화 시스템",
    description: "자동 강화 기능 해금 및 효율 증가",
    maxLevel: 10,
    cost: (lv) => Math.floor(500 * Math.pow(5, lv)),
    effect: (lv) => ({ autoUpgradeEfficiency: new Decimal(1 + lv * 0.2) })
  }
];
```

### 9.6 명성 횟수별 특별 보상

```
명성 5회:  "명성 가속" — 명성 직후 5분간 골드 ×10
명성 10회: 용사 Ice 해금
명성 20회: 자동 강화 기능 해금
명성 30회: "명성 연속" — 명성 포인트 계산 시 +50% 보너스
명성 50회: 스테이지 50부터 시작 가능 (스킵 옵션 등장)
명성 75회: 한계돌파 자동 발동 옵션 해금
명성 100회: 용사 Infinity 해금 + "전설 모드" 잠금 해제
```

### 9.7 전설 모드 (명성 100회 달성 이후)

```
전설 모드:
- 명성 대신 "초월" 시스템으로 대체됨
- 초월: 명성과 동일하지만 "초월 결정" 획득
- 초월 결정으로 더 강력한 영구 강화 가능
- 스케일이 한 단계 더 올라감 (×10^10 수준의 영구 강화)
- 전설 용사 시리즈 등장 (Lv.11~15)
```

---

## 10. 스킬 & 액티브 시스템

### 10.1 스킬 개요

```
스킬 = 플레이어가 직접 탭해서 발동하는 순간 강타 / 버프
스킬은 항상 옵션이며 강요되지 않음 (방치 플레이 가능)
하지만 스킬을 잘 쓰면 2~10배 더 빠르게 성장 가능
```

### 10.2 기본 스킬 목록

처음부터 4개 슬롯 제공. 각 슬롯에 다른 스킬 장착 가능.

```typescript
interface Skill {
  id: string;
  nameKo: string;
  description: string;
  cooldown: number;       // 초
  duration?: number;      // 지속 시간 (없으면 즉발)
  unlockCondition: string;
  effect: SkillEffect;
  emojiIcon: string;
}

const SKILLS: Skill[] = [
  {
    id: "power_slash",
    nameKo: "파워 슬래시",
    description: "현재 DPS의 50배 즉시 피해",
    cooldown: 10,
    unlockCondition: "start",
    effect: { type: "instant_damage", multiplier: 50 },
    emojiIcon: "⚔️"
  },
  {
    id: "battle_frenzy",
    nameKo: "전투 광기",
    description: "30초간 DPS ×5",
    cooldown: 60,
    duration: 30,
    unlockCondition: "stage_10",
    effect: { type: "dps_multiplier", multiplier: 5 },
    emojiIcon: "🔥"
  },
  {
    id: "gold_rush",
    nameKo: "골드 러시",
    description: "15초간 골드 획득 ×10",
    cooldown: 120,
    duration: 15,
    unlockCondition: "stage_25",
    effect: { type: "gold_multiplier", multiplier: 10 },
    emojiIcon: "💰"
  },
  {
    id: "critical_strike",
    nameKo: "크리티컬 스트라이크",
    description: "현재 DPS의 200배 크리티컬 피해 (화면 연출)",
    cooldown: 30,
    unlockCondition: "stage_50",
    effect: { type: "instant_damage", multiplier: 200 },
    emojiIcon: "💥"
  },
  {
    id: "time_warp",
    nameKo: "타임 워프",
    description: "오프라인 1시간치 보상 즉시 수령",
    cooldown: 3600, // 1시간
    unlockCondition: "stage_100",
    effect: { type: "offline_claim", hours: 1 },
    emojiIcon: "⏰"
  },
  {
    id: "hero_call",
    nameKo: "용사 집결",
    description: "모든 해금 용사가 1번씩 공격 (총 합산 피해)",
    cooldown: 180,
    unlockCondition: "unlock_3_heroes",
    effect: { type: "all_hero_attack" },
    emojiIcon: "⚡"
  },
  {
    id: "darkness_nova",
    nameKo: "다크 노바",
    description: "현재 스테이지 몬스터 HP 15% 즉시 제거",
    cooldown: 45,
    unlockCondition: "hero_dark_unlock",
    effect: { type: "percent_hp_damage", percent: 0.15 },
    emojiIcon: "🌑"
  },
  {
    id: "star_explosion",
    nameKo: "별 폭발",
    description: "60초간 한계돌파 조건 50% 완화 + DPS ×3",
    cooldown: 300,
    duration: 60,
    unlockCondition: "hero_star_unlock",
    effect: { type: "combined", effects: [
      { type: "breakthrough_condition_reduce", amount: 0.5 },
      { type: "dps_multiplier", multiplier: 3 }
    ]},
    emojiIcon: "🌟"
  },
  {
    id: "infinite_blade",
    nameKo: "무한의 검",
    description: "DPS의 1,000배 피해를 3초간 매 0.5초마다",
    cooldown: 120,
    duration: 3,
    unlockCondition: "hero_infinity_unlock",
    effect: { type: "dot_damage", multiplier: 1000, interval: 0.5 },
    emojiIcon: "♾️"
  },
  {
    id: "prestige_echo",
    nameKo: "명성의 메아리",
    description: "현재 명성 횟수 × DPS의 10배 즉시 피해",
    cooldown: 240,
    unlockCondition: "prestige_5",
    effect: { type: "instant_damage_prestige_scaled" },
    emojiIcon: "👑"
  }
];
```

### 10.3 스킬 업그레이드

```
각 스킬은 골드 또는 명성 포인트로 업그레이드 가능.
스킬 업그레이드 효과:
- 피해 배율 증가
- 쿨타임 감소
- 지속 시간 증가

스킬 업그레이드 최대 레벨: 50레벨
스킬 업그레이드 비용: 스킬 비용은 스테이지에 비례해서 자동 조정
```

### 10.4 스킬 콤보 시스템

```
특정 스킬 조합 사용 시 "콤보 보너스" 발동:

골드 콤보: [골드 러시] + [전투 광기] → 15초간 골드×10 + DPS×5 동시 발동
           보너스: 추가로 골드×2 (총 ×100 효과)

파워 콤보: [파워 슬래시] + [크리티컬 스트라이크] 5초 내 연속 사용
           보너스: 두 번째 스킬 피해 ×2

시간 콤보: [타임 워프] + [배틀 프렌지]
           보너스: 타임 워프 시간 +30분
```

---

## 11. 업적 시스템

### 11.1 업적 구조

```
총 업적 수: 약 200개 (v1.0 기준)
카테고리:
  - 스테이지 업적 (40개)
  - 전투 업적 (30개)
  - 골드 업적 (25개)
  - 강화 업적 (25개)
  - 명성 업적 (30개)
  - 스킬 업적 (20개)
  - 숨겨진 업적 (30개)
```

### 11.2 업적 목록 (주요)

#### 스테이지 업적

| 업적 이름 | 조건 | 보상 |
|----------|------|------|
| 첫 발걸음 | 스테이지 10 도달 | 골드 ×1.1 영구 |
| 던전 탐험가 | 스테이지 50 도달 | 공격력 ×1.1 영구 |
| 챕터 1 정복 | 스테이지 100 도달 | 모든 스탯 ×1.2 영구 |
| 마계 돌파 | 스테이지 250 도달 | 골드 ×1.3 영구 |
| 신화의 시작 | 스테이지 500 도달 | 공격력 ×1.5 영구 |
| 우주를 향해 | 스테이지 1000 도달 | 모든 스탯 ×2 영구 |
| 시간을 넘어 | 스테이지 2000 도달 | 명성 포인트 +50% 영구 |
| 개념의 파괴자 | 스테이지 5000 도달 | 특수 칭호 + 모든 스탯 ×5 영구 |
| 무한의 문 | 스테이지 10000 도달 | 전설 칭호 + 초월 포인트 ×2 영구 |

#### 전투 업적

| 업적 이름 | 조건 | 보상 |
|----------|------|------|
| 첫 처치 | 몬스터 1마리 처치 | — (튜토리얼) |
| 학살자 | 몬스터 1,000마리 처치 | 공격속도 +5% 영구 |
| 대학살 | 몬스터 1,000,000마리 처치 | 공격속도 +10% 영구 |
| 보스 슬레이어 | 보스 100회 처치 | 보스 골드 ×1.5 영구 |
| 챕터 정복자 | 챕터 보스 10회 처치 | 챕터 보스 골드 ×2 영구 |
| 한계돌파의 달인 | 한계돌파 100회 | 한계돌파 효과 +20% 영구 |
| 한계의 끝 | 한계돌파 500회 | 한계돌파 조건 80배로 완화 |
| 1초 킬 | 보스를 1초 내 처치 | 특수 칭호 |
| 콤보 마스터 | 스킬 콤보 50회 | 스킬 쿨타임 -10% 영구 |

#### 골드 업적

| 업적 이름 | 조건 | 보상 |
|----------|------|------|
| 첫 재산 | 골드 1,000 모으기 | — |
| 부자 용사 | 골드 1,000,000 모으기 | 골드 ×1.1 영구 |
| 황금의 손 | 누적 골드 획득 1e12 | 골드 ×1.2 영구 |
| 골드 신 | 누적 골드 획득 1e30 | 골드 ×1.5 영구 |
| 경제 붕괴 | 한 번에 1e20 골드 획득 | 특수 칭호 |

#### 명성 업적

| 업적 이름 | 조건 | 보상 |
|----------|------|------|
| 새 출발 | 첫 명성 | 명성 포인트 +10 |
| 10번의 부활 | 명성 10회 | 공격력 ×1.5 영구 |
| 100번의 전설 | 명성 100회 | 전설 모드 해금 |
| 마라톤 | 명성 500회 | 초월 전용 보너스 |
| 영원의 순환 | 명성 1000회 | 최고 명예 칭호 |

#### 숨겨진 업적

| 업적 이름 | 조건 | 보상 |
|----------|------|------|
| 야행성 | 새벽 2~4시에 플레이 | 야간 모드 테마 |
| 빠른 손 | 10초 내 스킬 5개 사용 | 스킬 피해 +5% 영구 |
| 인내 | 스테이지 1에서 1시간 체류 | 특수 아이템 |
| 극한 방치 | 오프라인 24시간 보상 수령 | 오프라인 보상 +10% 영구 |
| 명성 거부 | 스테이지 500 이상에서 명성 안 하고 버티기 | 도전 업적 칭호 |
| 0골드 영웅 | 골드 0원으로 30분 이상 버티기 | 정신력 칭호 |
| 제로의 용사 | 용사 제로 해금 | 특수 스토리 해금 |

### 11.3 업적 보상 적용 방식

```typescript
// 업적 보상은 별도 multiplier 스택으로 관리
// 모든 업적 보상 multiplier는 서로 곱함 (덧셈 아님)
function calculateAchievementMultiplier(
  achievements: Achievement[], 
  type: MultiplierType
): Decimal {
  let multiplier = new Decimal(1);
  for (const ach of achievements) {
    if (ach.completed && ach.reward?.type === type) {
      multiplier = multiplier.mul(ach.reward.multiplier);
    }
  }
  return multiplier;
}
```

---

## 12. 오프라인 보상 시스템

### 12.1 오프라인 보상 계산

```typescript
function calculateOfflineRewards(offlineMs: number, state: GameState): OfflineReward {
  // 최대 24시간만 인정
  const cappedMs = Math.min(offlineMs, 24 * 60 * 60 * 1000);
  const offlineSeconds = cappedMs / 1000;
  
  // 오프라인 효율: 기본 50% (명성 상점으로 최대 100%까지 향상)
  const efficiency = getOfflineEfficiency(state); // 0.5 ~ 1.0
  
  // 오프라인 중 골드 계산 = 현재 DPS 기반 골드 생성량 × 시간 × 효율
  const goldPerSecond = state.currentDPS
    .div(state.currentMonster.maxHP)
    .mul(state.currentStageGoldPerKill);
  
  const offlineGold = goldPerSecond.mul(offlineSeconds).mul(efficiency);
  
  return {
    gold: offlineGold,
    duration: cappedMs,
    efficiency,
    message: generateOfflineMessage(offlineSeconds, offlineGold)
  };
}
```

### 12.2 오프라인 보상 UI

```
앱 재실행 시 팝업:
┌─────────────────────────────────┐
│  💤 오프라인 보상                │
│                                  │
│  🕐 3시간 27분 동안 전투했어요!  │
│                                  │
│  획득한 골드:                    │
│  💰 1.23×10¹⁵ (1.23 Q)         │
│                                  │
│  (오프라인 효율: 70%)            │
│                                  │
│         [ 수령하기 ]             │
└─────────────────────────────────┘
```

### 12.3 오프라인 효율 향상

```
기본 효율: 50%
명성 상점 "오프라인 효율" 레벨당 +5%
최대 효율: 100% (명성 상점 Lv.10)

타임 워프 스킬: 오프라인 수령과 별개로 추가 1시간 보상
```

---

## 13. UI/UX 명세

### 13.1 전체 화면 구성

```
메인 화면 레이아웃 (모바일 세로 기준):

┌─────────────────────────────────┐  ← 상단바
│  🏆 Stage 127  💰 1.24T  ⚙️    │     (스테이지, 골드, 설정)
├─────────────────────────────────┤
│                                  │
│     [용사 이미지/이모지]          │  ← 전투 영역 (화면 40%)
│     ⚔️ 아이언                   │
│                                  │
│  VS                              │
│                                  │
│     [몬스터 이미지/이모지]        │
│     🟢 슬라임 변종 (#4)          │
│     HP: ████████░░ 80%          │
│                                  │
├─────────────────────────────────┤
│  DPS: 1.23T  │  목표: 127/10    │  ← 전투 정보
├─────────────────────────────────┤
│  [💥 한계돌파!]  ← 조건 충족 시 │  ← 한계돌파 버튼 (조건 시 빛남)
├─────────────────────────────────┤
│                                  │
│  [ ⚔️ 공격력 Lv.34  +1 ] [×10] │  ← 강화 패널
│  현재 비용: 247                  │
│  [ 🌪️ 공격속도 Lv.21 +1 ] [×10]│
│  현재 비용: 183                  │
│  [ 💰 골드획득  Lv.18  +1 ] [×10]│
│  현재 비용: 134                  │
│                                  │
├─────────────────────────────────┤
│  [⚔️] [🔥] [💰] [💥]           │  ← 스킬 바
│  10s  0s   60s  25s             │     (쿨타임 표시)
├─────────────────────────────────┤
│  🗡️메인  👥용사  🏆업적  👑명성 │  ← 하단 탭바
└─────────────────────────────────┘
```

### 13.2 탭별 화면 명세

#### 메인 탭 (전투)
- 위 레이아웃 그대로
- 한계돌파 버튼은 조건 미충족 시 흐릿하게 표시 (탭 불가)
- 강화 버튼: 골드 부족 시 빨간색, 충분 시 초록색
- DPS 숫자: 실시간 업데이트 (1초 간격)

#### 용사 탭
```
┌─────────────────────────────────┐
│  👥 용사                         │
├─────────────────────────────────┤
│ 현재 용사: ⚔️ 아이언             │
│ [현재 용사 스탯 요약]             │
├─────────────────────────────────┤
│ 해금된 용사 목록:                │
│                                  │
│ ✅ ⚔️ 아이언     [선택됨]        │
│    공격: 1.0x  속도: 1.0x        │
│    패시브: 없음                  │
│                                  │
│ ✅ 🏃 스위프트   [선택]          │
│    공격: 0.8x  속도: 1.5x        │
│    패시브: 전체 공속 +5%         │
│                                  │
│ 🔒 ❄️ 아이스    [명성 1회 필요]  │
│    ???                           │
│                                  │
│ (스크롤 가능)                    │
└─────────────────────────────────┘
```

#### 업적 탭
```
┌─────────────────────────────────┐
│  🏆 업적  [달성: 43/200]        │
├─────────────────────────────────┤
│ [스테이지] [전투] [골드] [명성] [🔒]
│ (카테고리 필터 탭)               │
├─────────────────────────────────┤
│ ✅ 첫 발걸음      골드 ×1.1 영구 │
│    스테이지 10 도달              │
│                                  │
│ ✅ 던전 탐험가    공격력 ×1.1 영구│
│    스테이지 50 도달              │
│                                  │
│ ○  챕터 1 정복   모든 스탯 ×1.2  │
│    스테이지 100 도달 (현재: 72)  │
│    ████████░░ 72%               │
│                                  │
│ (스크롤 가능)                    │
└─────────────────────────────────┘
```

#### 명성 탭
```
┌─────────────────────────────────┐
│  👑 명성 시스템                  │
├─────────────────────────────────┤
│ 현재 명성: 3회                  │
│ 누적 명성 포인트: 247            │
│                                  │
│ ┌─────────────────────────────┐ │
│ │  지금 명성하면:              │ │
│ │  +178 명성 포인트 획득       │ │
│ │                              │ │
│ │  💡 스테이지 300 도달 시     │ │
│ │     약 2배 더 효율적입니다   │ │
│ │     (현재: Stage 127)        │ │
│ │                              │ │
│ │       [명성 실행]            │ │
│ └─────────────────────────────┘ │
├─────────────────────────────────┤
│ 명성 상점 (보유: 247 포인트)     │
│                                  │
│ ⚔️ 시작 전투력    Lv.2/200      │
│   효과: 시작 공격력 ×2.25       │
│   다음 레벨: 33 포인트           │
│            [구매]               │
│                                  │
│ 💰 골드 수확량    Lv.1/200      │
│   효과: 골드 획득 ×1.4          │
│   다음 레벨: 11 포인트           │
│            [구매]               │
│                                  │
│ (스크롤 가능)                    │
└─────────────────────────────────┘
```

### 13.3 숫자 표기 규칙

```typescript
// 숫자 포맷팅 함수
function formatNumber(n: Decimal, lang: Language): string {
  if (lang === "ko") {
    return formatKorean(n);
  }
  return formatEnglish(n);
}

// 한국어 표기
function formatKorean(n: Decimal): string {
  const num = n.toNumber();
  if (num < 1_000) return num.toFixed(0);
  if (num < 10_000) return (num/1_000).toFixed(1) + "천";
  if (num < 100_000_000) return (num/10_000).toFixed(1) + "만";
  if (num < 1_000_000_000_000) return (num/100_000_000).toFixed(1) + "억";
  if (num < 1e16) return (num/1e12).toFixed(1) + "조";
  // 이후 지수 표기
  return n.toExponential(2);
  // 예: "1.23e+20"
}

// 영어 표기 (short scale)
function formatEnglish(n: Decimal): string {
  const suffixes = ["", "K", "M", "B", "T", "Qa", "Qi", "Sx", "Sp", "Oc", "No", "Dc"];
  // 1K = 1,000
  // 1M = 1,000,000
  // ...
  // 이후 지수 표기
}
```

### 13.4 애니메이션 명세

```
1. 몬스터 피해 애니메이션:
   - 피해 숫자가 몬스터 위에서 위로 float하며 사라짐
   - 크리티컬: 더 크고 빨간색
   - 지속시간: 0.8초

2. 골드 획득 애니메이션:
   - "+골드" 텍스트가 우측 상단으로 float
   - 지속시간: 0.6초
   - 폰트: 보통 크기

3. 한계돌파 애니메이션:
   - 화면 flash (0.1초)
   - 스테이지 카운터 증가 (숫자 롤링, 0.5초)
   - 파티클 폭발 (0.5초)
   - 총 1.2초

4. 몬스터 처치:
   - 몬스터 이모지 흔들림 후 페이드아웃 (0.3초)
   - 다음 몬스터 페이드인 (0.2초)

5. 강화 구매:
   - 버튼 눌림 효과
   - 레벨 숫자 증가 애니메이션 (0.2초)

6. 레벨업 팡파레:
   - 마일스톤 도달 시: 작은 폭죽 파티클
   - 용사 해금 시: 전체화면 연출 (1초)

7. 명성 연출:
   - 전체화면 페이드아웃 → 흰색 플래시 → 페이드인
   - "명성! ×X 배 강해집니다" 텍스트
   - 총 1.5초
```

### 13.5 색상 팔레트

```
메인 배경: #0a0a1a (다크 네이비)
카드 배경: #12122a
강조색 (주황): #FF8C00
강조색 (금색): #FFD700
성공/완료: #00C853
경고/한계돌파: #FF4500
텍스트 주: #FFFFFF
텍스트 보조: #AAAACC
HP바 색상: #FF4444 → #44FF44 (HP에 따라 그라데이션)
골드 색상: #FFD700
```

### 13.6 웹 vs 모바일 UI 차이

```
웹 (가로 레이아웃 가능):
- 화면 최대 너비 480px (모바일 시뮬레이션)
- 중앙 정렬, 양옆 여백
- 마우스 클릭 최적화
- 키보드 단축키 지원 (1~4: 스킬, Q: 한계돌파)

모바일:
- 전체 화면 사용
- 하단 탭바 (엄지손가락 닿는 위치)
- 햅틱 피드백 (iOS: taptic, Android: vibrate)
- 세로 모드 고정
```

---

## 14. 저장 / 불러오기 / 내보내기 시스템

### 14.1 자동 저장

```typescript
// 5초 디바운스 자동 저장
let saveTimeout: ReturnType<typeof setTimeout> | null = null;

function scheduleSave(state: GameState) {
  if (saveTimeout) clearTimeout(saveTimeout);
  saveTimeout = setTimeout(() => {
    saveGame(state);
  }, 5000);
}

// 백그라운드 전환 시 즉시 저장 (앱)
AppState.addEventListener('change', (nextState) => {
  if (nextState === 'background') {
    saveGame(getGameState()); // 즉시
  }
});
```

### 14.2 저장 데이터 구조

```typescript
interface SaveData {
  version: string;          // 세이브 파일 버전 (마이그레이션용)
  timestamp: number;        // 저장 시각 Unix ms
  lastActiveTime: number;   // 마지막 활동 시각 (오프라인 계산용)
  
  // 핵심 진행 상태
  currentStage: number;
  highestStage: number;
  gold: string;             // Decimal.toString()
  
  // 강화
  upgrades: {
    attackPower: number;    // 강화 레벨
    attackSpeed: number;
    goldGain: number;
  };
  
  // 용사
  unlockedHeroes: string[];
  activeHeroId: string;
  
  // 명성
  prestigeCount: number;
  prestigePoints: number;
  prestigeUpgrades: Record<string, number>; // 업그레이드 ID → 레벨
  
  // 스킬
  unlockedSkills: string[];
  equippedSkills: string[];  // 4개 슬롯
  skillLevels: Record<string, number>;
  
  // 업적
  completedAchievements: string[];
  achievementProgress: Record<string, number>;
  
  // 통계
  stats: {
    totalMonstersKilled: string;
    totalGoldEarned: string;
    totalPlayTimeSeconds: number;
    totalBreakthroughs: number;
  };
  
  // 설정
  settings: {
    language: "ko" | "en" | "ja" | "zh";
    numberFormat: "korean" | "english";
    soundEnabled: boolean;
    vibrationEnabled: boolean;
    autoUpgrade: boolean;
    autoUpgradePriority: "balanced" | "attack" | "speed" | "gold";
    autoUpgradePercent: number; // 10~90
  };
}
```

### 14.3 내보내기 / 가져오기

```typescript
function exportSave(state: GameState): string {
  const saveData: SaveData = serializeState(state);
  const json = JSON.stringify(saveData);
  const base64 = btoa(encodeURIComponent(json)); // URL 안전 base64
  return `NUMBERHERO_SAVE_${GAME_VERSION}_${base64}`;
}

function importSave(saveString: string): GameState | Error {
  try {
    if (!saveString.startsWith("NUMBERHERO_SAVE_")) {
      throw new Error("올바른 세이브 파일이 아닙니다.");
    }
    
    const base64Part = saveString.split("_").slice(3).join("_");
    const json = decodeURIComponent(atob(base64Part));
    const saveData: SaveData = JSON.parse(json);
    
    // 버전 마이그레이션
    const migratedData = migrateSave(saveData);
    
    return deserializeState(migratedData);
  } catch (e) {
    return new Error("세이브 파일을 읽을 수 없습니다: " + e.message);
  }
}

// 버전 마이그레이션
function migrateSave(data: SaveData): SaveData {
  const migrations: Record<string, (d: SaveData) => SaveData> = {
    "1.0.0": (d) => d, // 기준 버전
    "1.1.0": (d) => ({ ...d, /* 새 필드 추가 */ }),
    // 이후 버전마다 추가
  };
  
  let current = data;
  for (const [version, migrate] of Object.entries(migrations)) {
    if (compareVersions(data.version, version) < 0) {
      current = migrate(current);
    }
  }
  return current;
}
```

### 14.4 내보내기 UI

```
설정 화면 → 데이터 관리:

웹:
  [클립보드에 복사] - 세이브 코드를 클립보드에
  [파일로 저장] - .txt 파일 다운로드
  [코드 입력 불러오기] - 텍스트 입력창
  [파일에서 불러오기] - 파일 선택

모바일:
  [공유하기] - 공유 시트 열기 (메모, 카카오톡 등으로 저장 가능)
  [클립보드에 복사]
  [코드 붙여넣기] - 텍스트 입력창
```

---

## 15. 설정 & 언어 시스템

### 15.1 지원 언어

```
v1.0 출시: 한국어(ko), 영어(en)
v1.1 예정: 일본어(ja), 중국어 간체(zh-CN)
```

### 15.2 번역 파일 구조

```typescript
// packages/core/src/i18n/ko.ts
export const ko = {
  // UI
  tab_main: "메인",
  tab_heroes: "용사",
  tab_achievements: "업적",
  tab_prestige: "명성",
  
  // 강화
  upgrade_attack: "공격력 강화",
  upgrade_speed: "공격속도 강화",
  upgrade_gold: "골드 강화",
  upgrade_level: "Lv.{{level}}",
  upgrade_cost: "비용: {{cost}}",
  upgrade_effect: "효과: +{{percent}}%/레벨",
  
  // 전투
  stage: "스테이지",
  monster_hp: "HP",
  dps: "초당 피해",
  breakthrough: "한계돌파!",
  breakthrough_desc: "현재 DPS가 {{ratio}}배! {{stages}}스테이지 스킵 가능",
  
  // 명성
  prestige_title: "명성 시스템",
  prestige_count: "명성 {{count}}회",
  prestige_points: "명성 포인트: {{points}}",
  prestige_gain: "+{{points}} 포인트 획득",
  prestige_optimal: "스테이지 {{stage}} 도달 시 약 {{times}}배 효율",
  prestige_confirm: "정말 명성하시겠습니까?\n현재 진행도가 초기화됩니다.",
  prestige_execute: "명성 실행",
  
  // 오프라인
  offline_title: "오프라인 보상",
  offline_duration: "{{duration}} 동안 전투했어요!",
  offline_gold: "획득한 골드: {{gold}}",
  offline_efficiency: "오프라인 효율: {{percent}}%",
  offline_claim: "수령하기",
  
  // 설정
  settings_title: "설정",
  settings_language: "언어",
  settings_sound: "사운드",
  settings_vibration: "진동",
  settings_number_format: "숫자 표기",
  settings_number_korean: "한국식 (만, 억, 조)",
  settings_number_english: "영어식 (K, M, B)",
  settings_save: "저장 관리",
  settings_export: "세이브 내보내기",
  settings_import: "세이브 불러오기",
  settings_reset: "게임 초기화",
  settings_reset_confirm: "정말 초기화하시겠습니까? 되돌릴 수 없습니다!",
  
  // 업적
  achievement_completed: "업적 달성!",
  achievement_progress: "{{current}}/{{target}}",
  
  // 용사
  hero_active: "선택됨",
  hero_select: "선택",
  hero_locked: "잠금",
  hero_unlock_condition: "해금 조건: {{condition}}",
  hero_passive: "패시브: {{effect}}",
  
  // 스킬
  skill_cooldown: "{{seconds}}초",
  skill_ready: "준비",
  
  // 숫자 단위 (한국식)
  unit_thousand: "천",
  unit_tenthousand: "만",
  unit_hundredmillion: "억",
  unit_trillion: "조",
};
```

### 15.3 설정 화면 레이아웃

```
설정 (Settings)
├── 언어 / Language
│     [한국어] [English]
├── 숫자 표기
│     [한국식: 1만, 1억] [영어식: 10K, 100M]
├── 사운드
│     [ON / OFF 토글]
├── 진동 (모바일만)
│     [ON / OFF 토글]
├── 자동 강화
│     [ON / OFF 토글]
│     └── 우선순위: [균등] [공격] [속도] [골드]
│     └── 비율: [← 슬라이더 →] 50%
├── 데이터 관리
│     [세이브 내보내기]
│     [세이브 불러오기]
│     ─────────────────
│     [게임 초기화 ⚠️]
└── 정보
      버전: 1.0.0
      만든이: ...
```

---

## 16. 전체 콘텐츠 목록

### 16.1 v1.0 출시 콘텐츠 요약

| 카테고리 | 항목 수 | 비고 |
|---------|--------|------|
| 용사 | 15명 | 1~4번은 초반 해금 |
| 스테이지 | 무한 (설계상 5000+) | Era 1~5 완성 |
| 몬스터 테마 | 50+ 종류 | Era별 고유 외형 |
| 강화 종류 | 3종 | 단순함 유지 |
| 스킬 | 10개 | 4개 슬롯 장착 |
| 업적 | 200개 | 숨김 30개 포함 |
| 명성 상점 강화 | 10종 | 각 최대 50~200레벨 |
| 언어 | 2개 (ko, en) | |

### 16.2 콘텐츠 해금 타임라인

```
게임 시작:
  - 용사 아이언
  - 강화 3종
  - 스킬 파워 슬래시
  - Era 1 몬스터

스테이지 10:
  - 스킬 전투 광기 해금

스테이지 20:
  - 용사 스위프트 해금

스테이지 25:
  - 스킬 골드 러시 해금

스테이지 50:
  - 용사 골든 해금
  - 스킬 크리티컬 스트라이크 해금

스테이지 100:
  - 용사 스톰 해금
  - 스킬 타임 워프 해금
  - Era 2 시작

명성 1회:
  - 용사 아이스 해금
  - 명성 상점 오픈
  - 명성 관련 업적 시작

명성 3회:
  - 용사 파이어 해금

명성 5회:
  - 스킬 명성의 메아리 해금
  - 명성 가속 버프

명성 10회:
  - 용사 라이트 해금
  - 스킬 용사 집결 해금

명성 20회:
  - 자동 강화 기능 해금

명성 50회:
  - 스테이지 50 스킵 옵션

명성 75회:
  - 한계돌파 자동 발동 옵션

명성 100회:
  - 전설 모드 해금
  - 용사 인피니티 해금
  - 초월 시스템 오픈

업적 90% + 명성 100회:
  - 용사 제로 해금 (비밀)
```

---

## 17. 프로젝트 파일 구조

### 17.1 전체 구조 (상세)

```
numberhero/
│
├── package.json                    # 모노레포 루트
├── turbo.json                      # Turborepo 설정
├── tsconfig.base.json              # 공통 TypeScript 설정
│
├── packages/
│   │
│   ├── core/                       # 게임 로직 패키지
│   │   ├── package.json
│   │   ├── tsconfig.json
│   │   └── src/
│   │       ├── index.ts            # 퍼블릭 API 엔트리
│   │       │
│   │       ├── engine/
│   │       │   ├── gameLoop.ts     # 게임 루프 (setInterval)
│   │       │   ├── offlineEngine.ts # 오프라인 보상 계산
│   │       │   └── tickProcessor.ts # 틱 처리 (전투, 골드 등)
│   │       │
│   │       ├── systems/
│   │       │   ├── combat.ts       # 전투 계산
│   │       │   ├── upgrade.ts      # 강화 시스템
│   │       │   ├── prestige.ts     # 명성 시스템
│   │       │   ├── hero.ts         # 용사 시스템
│   │       │   ├── skill.ts        # 스킬 시스템
│   │       │   ├── achievement.ts  # 업적 시스템
│   │       │   ├── breakthrough.ts # 한계돌파 시스템
│   │       │   └── save.ts         # 저장/불러오기
│   │       │
│   │       ├── data/
│   │       │   ├── heroes.ts       # 용사 데이터 상수
│   │       │   ├── monsters.ts     # 몬스터 데이터 상수
│   │       │   ├── skills.ts       # 스킬 데이터 상수
│   │       │   ├── achievements.ts # 업적 데이터 상수
│   │       │   ├── prestige.ts     # 명성 상점 데이터
│   │       │   └── balance.ts      # 밸런스 상수 (수식들)
│   │       │
│   │       ├── store/
│   │       │   ├── gameStore.ts    # Zustand 스토어 (메인)
│   │       │   └── slices/
│   │       │       ├── combatSlice.ts
│   │       │       ├── upgradeSlice.ts
│   │       │       ├── prestigeSlice.ts
│   │       │       ├── heroSlice.ts
│   │       │       ├── skillSlice.ts
│   │       │       ├── achievementSlice.ts
│   │       │       └── settingsSlice.ts
│   │       │
│   │       ├── i18n/
│   │       │   ├── index.ts        # i18n 유틸
│   │       │   ├── ko.ts           # 한국어
│   │       │   └── en.ts           # 영어
│   │       │
│   │       └── utils/
│   │           ├── decimal.ts      # BigNumber 유틸
│   │           ├── format.ts       # 숫자 포맷팅
│   │           ├── version.ts      # 버전 비교
│   │           └── misc.ts         # 기타 유틸
│   │
│   ├── web/                        # React 웹 앱
│   │   ├── package.json
│   │   ├── vite.config.ts
│   │   ├── index.html
│   │   └── src/
│   │       ├── main.tsx
│   │       ├── App.tsx             # 루트 컴포넌트
│   │       │
│   │       ├── components/         # 재사용 컴포넌트
│   │       │   ├── NumberDisplay.tsx     # 숫자 표시
│   │       │   ├── HPBar.tsx             # HP 바
│   │       │   ├── UpgradeButton.tsx     # 강화 버튼
│   │       │   ├── SkillButton.tsx       # 스킬 버튼
│   │       │   ├── BreakthroughButton.tsx # 한계돌파 버튼
│   │       │   ├── MonsterDisplay.tsx    # 몬스터 표시
│   │       │   ├── HeroDisplay.tsx       # 용사 표시
│   │       │   ├── DamageFloat.tsx       # 피해 숫자 플로팅
│   │       │   ├── ParticleEffect.tsx    # 파티클
│   │       │   └── Modal.tsx             # 모달
│   │       │
│   │       ├── screens/
│   │       │   ├── MainScreen.tsx        # 전투 메인
│   │       │   ├── HeroesScreen.tsx      # 용사 목록
│   │       │   ├── AchievementsScreen.tsx # 업적
│   │       │   ├── PrestigeScreen.tsx    # 명성
│   │       │   └── SettingsScreen.tsx    # 설정
│   │       │
│   │       ├── hooks/
│   │       │   ├── useGameLoop.ts        # 게임 루프 훅
│   │       │   └── useOfflineReward.ts   # 오프라인 보상 훅
│   │       │
│   │       └── storage/
│   │           └── webStorage.ts         # localStorage 어댑터
│   │
│   └── mobile/                     # React Native (Expo) 앱
│       ├── package.json
│       ├── app.json                # Expo 설정
│       ├── app.config.ts
│       └── src/
│           ├── App.tsx
│           │
│           ├── components/         # 웹과 동일한 구조, RN 컴포넌트
│           │   ├── NumberDisplay.tsx
│           │   ├── HPBar.tsx
│           │   ├── UpgradeButton.tsx
│           │   ├── SkillButton.tsx
│           │   ├── BreakthroughButton.tsx
│           │   ├── MonsterDisplay.tsx
│           │   ├── HeroDisplay.tsx
│           │   ├── DamageFloat.tsx
│           │   └── Modal.tsx
│           │
│           ├── screens/
│           │   ├── MainScreen.tsx
│           │   ├── HeroesScreen.tsx
│           │   ├── AchievementsScreen.tsx
│           │   ├── PrestigeScreen.tsx
│           │   └── SettingsScreen.tsx
│           │
│           ├── navigation/
│           │   └── TabNavigator.tsx
│           │
│           ├── hooks/
│           │   ├── useGameLoop.ts
│           │   ├── useOfflineReward.ts
│           │   └── useAppState.ts    # 포/백그라운드 감지
│           │
│           └── storage/
│               └── mobileStorage.ts  # AsyncStorage 어댑터
│
└── docs/
    ├── 숫자용사_게임기획서.md       # 이 문서
    └── DEVELOPMENT.md              # 개발 설정 가이드
```

---

## 18. 데이터 스키마 (JSON)

### 18.1 전체 게임 상태 타입 (TypeScript)

```typescript
// packages/core/src/store/types.ts

import Decimal from 'break_infinity.js';

// ─── 설정 ───────────────────────────────────────────────
export interface Settings {
  language: 'ko' | 'en' | 'ja' | 'zh';
  numberFormat: 'korean' | 'english';
  soundEnabled: boolean;
  vibrationEnabled: boolean;
  autoUpgrade: boolean;
  autoUpgradePriority: 'balanced' | 'attack' | 'speed' | 'gold';
  autoUpgradePercent: number; // 0.1 ~ 0.9
}

// ─── 강화 ───────────────────────────────────────────────
export interface UpgradeState {
  attackPower: number;   // 레벨
  attackSpeed: number;
  goldGain: number;
}

// ─── 용사 ───────────────────────────────────────────────
export interface HeroState {
  unlockedIds: string[];
  activeId: string;
}

// ─── 스킬 ───────────────────────────────────────────────
export interface SkillState {
  unlockedIds: string[];
  equippedIds: [string, string, string, string]; // 4 슬롯
  levels: Record<string, number>;
  cooldowns: Record<string, number>; // 남은 쿨타임 (초)
  activeBuffs: ActiveBuff[];
}

export interface ActiveBuff {
  skillId: string;
  type: string;
  value: Decimal;
  remainingSeconds: number;
}

// ─── 전투 ───────────────────────────────────────────────
export interface CombatState {
  currentStage: number;
  highestStage: number;
  monstersKilledInStage: number; // 현재 스테이지 처치 수 (10마리마다 보스)
  currentMonster: MonsterState;
  isBossFight: boolean;
  isChapterBoss: boolean;
}

export interface MonsterState {
  id: string;
  nameKo: string;
  nameEn: string;
  emoji: string;
  maxHP: Decimal;
  currentHP: Decimal;
}

// ─── 명성 ───────────────────────────────────────────────
export interface PrestigeState {
  count: number;
  totalPoints: number;
  spentPoints: number;
  upgrades: Record<string, number>; // upgradeId → level
  specialRewardsUnlocked: string[];
}

// ─── 업적 ───────────────────────────────────────────────
export interface AchievementState {
  completed: string[];              // 완료된 업적 ID
  progress: Record<string, number>; // 진행도
}

// ─── 통계 ───────────────────────────────────────────────
export interface StatsState {
  totalMonstersKilled: Decimal;
  totalGoldEarned: Decimal;
  totalPlayTimeSeconds: number;
  totalBreakthroughs: number;
  totalPrestige: number;
}

// ─── 전체 게임 상태 ─────────────────────────────────────
export interface GameState {
  // 메타
  saveVersion: string;
  lastSaveTime: number;
  lastActiveTime: number;
  
  // 재화
  gold: Decimal;
  
  // 서브 상태
  settings: Settings;
  upgrades: UpgradeState;
  heroes: HeroState;
  skills: SkillState;
  combat: CombatState;
  prestige: PrestigeState;
  achievements: AchievementState;
  stats: StatsState;
  
  // 파생 계산값 (저장 안 함, 실시간 계산)
  computed: {
    totalDPS: Decimal;
    goldPerSecond: Decimal;
    breakthroughAvailable: boolean;
    breakthroughEffect: BreakthroughEffect | null;
  };
}

export interface BreakthroughEffect {
  skipStages: number;
  goldMultiplier: Decimal;
  tempDPSBoostSeconds: number;
  tempDPSBoostMultiplier: Decimal;
}
```

### 18.2 저장 파일 JSON 예시

```json
{
  "saveVersion": "1.0.0",
  "lastSaveTime": 1704067200000,
  "lastActiveTime": 1704067195000,
  "gold": "1.234e+12",
  "settings": {
    "language": "ko",
    "numberFormat": "korean",
    "soundEnabled": true,
    "vibrationEnabled": true,
    "autoUpgrade": false,
    "autoUpgradePriority": "balanced",
    "autoUpgradePercent": 0.5
  },
  "upgrades": {
    "attackPower": 34,
    "attackSpeed": 21,
    "goldGain": 18
  },
  "heroes": {
    "unlockedIds": ["iron", "swift", "golden"],
    "activeId": "storm"
  },
  "skills": {
    "unlockedIds": ["power_slash", "battle_frenzy", "gold_rush", "critical_strike"],
    "equippedIds": ["power_slash", "battle_frenzy", "gold_rush", "critical_strike"],
    "levels": { "power_slash": 5, "battle_frenzy": 3 },
    "cooldowns": { "power_slash": 0, "battle_frenzy": 24.5 },
    "activeBuffs": []
  },
  "combat": {
    "currentStage": 127,
    "highestStage": 142,
    "monstersKilledInStage": 4,
    "currentMonster": {
      "id": "goblin_variant",
      "nameKo": "변종 고블린",
      "nameEn": "Variant Goblin",
      "emoji": "👺",
      "maxHP": "2.34e+19",
      "currentHP": "1.87e+19"
    },
    "isBossFight": false,
    "isChapterBoss": false
  },
  "prestige": {
    "count": 3,
    "totalPoints": 247,
    "spentPoints": 44,
    "upgrades": {
      "starting_power": 2,
      "gold_bonus": 1
    },
    "specialRewardsUnlocked": ["prestige_5_boost"]
  },
  "achievements": {
    "completed": ["first_step", "dungeon_explorer", "first_prestige"],
    "progress": {
      "chapter_1": 127,
      "monsters_1000": 1247
    }
  },
  "stats": {
    "totalMonstersKilled": "12345",
    "totalGoldEarned": "4.56e+15",
    "totalPlayTimeSeconds": 12600,
    "totalBreakthroughs": 23,
    "totalPrestige": 3
  }
}
```

### 18.3 몬스터 데이터 상수 구조

```typescript
// packages/core/src/data/monsters.ts

export interface MonsterTemplate {
  id: string;
  nameKo: string;
  nameEn: string;
  emoji: string;
  stageRange: [number, number]; // [최소 스테이지, 최대 스테이지]
  era: number;                  // Era 번호
  hpMultiplier: number;         // 기본 HP 공식에 곱하는 계수 (기본 1.0)
  goldMultiplier: number;       // 기본 골드 공식에 곱하는 계수 (기본 1.0)
}

// 몬스터 결정 함수
function getMonsterForStage(stage: number): MonsterTemplate {
  // stage에 해당하는 stageRange의 몬스터 반환
  // 보스 스테이지(10의 배수)는 별도 처리
}
```

---

## 19. 개발 우선순위 및 단계

### Phase 1: 코어 게임 루프 (MVP)

**목표:** 플레이 가능한 가장 기본 버전

```
구현 항목:
□ 모노레포 셋업 (Turborepo)
□ @numberhero/core 패키지 초기화
□ break_infinity.js 통합
□ Zustand 스토어 기본 구조
□ 게임 루프 (setInterval, 10틱/초)
□ 전투 시스템 (몬스터 HP 감소, 처치, 다음 몬스터)
□ 골드 획득 시스템
□ 강화 3종 (비용, 효과 계산)
□ 스테이지 진행 (1~100)
□ 몬스터 데이터 Era 1 (Stage 1~100)
□ 기본 UI: 메인 화면 (웹 먼저)
□ 숫자 포맷팅 (한국어, 영어)
□ localStorage 저장/불러오기
□ 내보내기/가져오기 (Base64)
```

### Phase 2: 핵심 시스템 추가

```
구현 항목:
□ 한계돌파 시스템 (조건, 효과, 연출)
□ 명성 시스템 (리셋, 포인트 계산, 명성 상점)
□ 용사 시스템 (1~4번 용사, 해금, 선택, 패시브)
□ 스킬 시스템 (기본 4개 스킬, 쿨타임)
□ 몬스터 데이터 Era 2, 3 추가
□ 업적 시스템 (스테이지/전투 카테고리 먼저)
□ 오프라인 보상 시스템
□ 마일스톤 강화 보너스
□ 애니메이션 기본 (데미지 플로팅, 몬스터 처치)
□ 탭 UI (용사, 업적, 명성 탭)
□ 설정 화면 (언어, 저장)
```

### Phase 3: 콘텐츠 & 폴리시

```
구현 항목:
□ 용사 5~10번 해금
□ 스킬 나머지 6개 추가
□ 몬스터 데이터 Era 4, 5 추가
□ 업적 전체 200개 구현
□ 명성 상점 전체 10종 강화
□ 한계돌파 마스터리
□ 자동 강화 시스템
□ 스킬 콤보 시스템
□ 전설 모드 (명성 100회 이후)
□ 애니메이션 폴리시 (한계돌파, 명성 연출)
□ 오프라인 보상 UI 개선
□ 진동/햅틱 (모바일)
```

### Phase 4: 모바일 앱 빌드

```
구현 항목:
□ React Native 프로젝트 셋업 (Expo)
□ 모바일 컴포넌트 구현 (웹 컴포넌트 포팅)
□ 탭 네비게이션 (React Navigation)
□ AsyncStorage 저장소 어댑터
□ AppState 처리 (포/백그라운드)
□ 공유 시트 (내보내기)
□ Android 빌드 설정 (app.json)
□ iOS 빌드 설정 (app.json)
□ Expo EAS Build 설정
□ 스토어 출시 준비 (아이콘, 스플래시)
```

### Phase 5: QA & 출시

```
□ 밸런스 테스트 (스테이지 1~500 플레이스루)
□ 세이브 마이그레이션 테스트
□ 오프라인 보상 정확도 테스트
□ 다국어 텍스트 검수
□ 성능 최적화 (메모리 누수 체크)
□ 웹 배포 (Vercel 또는 Netlify)
□ Android APK → Google Play
□ iOS IPA → App Store
```

---

## 20. 추후 업데이트 로드맵

### v1.1: 장비 시스템

```
내용:
- 몬스터 처치 시 낮은 확률로 "장비 파편" 드롭
- 장비 파편을 모아 무기/방어구 조합
- 장비는 특수 효과 부여 (예: "보스 처치 시 한계돌파 쿨타임 -5초")
- 장비는 명성해도 유지됨
```

### v1.2: 던전 모드

```
내용:
- 특수 "던전" 입장 (일일 3회)
- 던전은 제한 시간 5분, 특수 규칙 적용
- 던전 완료 시 "던전 코인" 획득
- 던전 코인 상점: 희귀 강화 아이템
```

### v1.3: 길드 & 소셜

```
내용:
- 로컬 랭킹 (디바이스 내 최고 기록)
- 서버 주간 랭킹 (스테이지 기준)
- 길드 시스템 (5인, 길드 보스 공동 처치)
- 선택 사항: 소셜 기능 없이도 완전 플레이 가능
```

### v1.4: 시즌 시스템

```
내용:
- 매 30일 새 시즌
- 시즌 전용 챌린지 몬스터
- 시즌 랭킹 보상
- 시즌 전용 용사 스킨 (비주얼만 변경)
```

### v2.0: 세계관 확장

```
내용:
- Era 8, 9, 10 추가 (새 세계관)
- 2번째 플레이어블 캐릭터 (마법사 계열)
- 완전히 다른 스킬 세트
- 용사와 마법사 파티 시스템
```

---

## 부록 A: 핵심 수식 요약

```
─── 기본 수치 ───
몬스터 HP(stage) = 10 × 1.5^stage
골드 드롭(stage) = 몬스터 HP × 0.1
보스 HP 배율 = ×10 (미니보스), ×50 (챕터보스)

─── 강화 ───
공격력 비용(lv) = 10 × 1.07^lv
공격속도 비용(lv) = 25 × 1.08^lv
골드강화 비용(lv) = 15 × 1.075^lv

공격력 효과 배율 = 1.15^lv
공격속도 효과 배율 = 1.10^lv
골드강화 효과 배율 = 1.12^lv

─── 전투 ───
DPS = 공격력강화배율 × 공격속도강화배율 × 용사기본DPS × 각종배율
데미지/초 = DPS (지속 딜)

─── 명성 ───
명성 포인트 = floor( (최고스테이지/10)^1.5 )

─── 한계돌파 ───
발동 조건: DPS ≥ 현재몬스터HP × 100
스킵 스테이지: floor(log10(DPS/HP) × 10)
골드 배율: sqrt(DPS/HP)

─── 오프라인 ───
시간당 골드 = DPS × 3600 / 처치시간 × 골드/처치 × 효율(0.5~1.0)
최대 오프라인: 24시간
```

## 부록 B: 개발 환경 설정 명령어

```bash
# 1. 프로젝트 클론 후 의존성 설치
npm install

# 2. 웹 개발 서버 실행
npm run dev --workspace=packages/web

# 3. 모바일 개발 (Expo)
npm run dev --workspace=packages/mobile
# → Expo Go 앱으로 QR코드 스캔

# 4. 코어 빌드
npm run build --workspace=packages/core

# 5. 전체 빌드
npx turbo build

# 6. Android 빌드 (EAS)
cd packages/mobile
npx eas build --platform android

# 7. iOS 빌드 (EAS, Mac 필요)
npx eas build --platform ios
```

## 부록 C: 스토어 출시 메타데이터

```
앱 이름 (한국어): 숫자 용사 - 방치형 RPG
앱 이름 (영어): Number Hero - Idle RPG

카테고리: 게임 > 롤플레이잉 / 전략

키워드:
  한국어: 방치형, 방치게임, RPG, 클리커, 자동사냥, 인크리멘탈
  영어: idle, incremental, rpg, clicker, auto battle, number

짧은 설명:
  레벨 1 용사로 시작해 우주적 존재가 되는 방치형 RPG!
  단순하지만 깊은 성장의 재미. 오프라인에서도 자라납니다.

긴 설명:
  [게임 특징]
  ✓ 단 3가지 강화로 구성된 단순한 시스템
  ✓ 한계돌파! 한 번의 탭으로 수천 배 성장
  ✓ 오프라인 24시간 보상 자동 누적
  ✓ 15명의 용사와 200개 이상의 업적
  ✓ 완료가 없는 무한 성장

최소 사양:
  Android: 6.0 이상
  iOS: 13.0 이상
  웹: 최신 Chrome, Safari, Firefox
```

---

> **기획서 작성 완료**  
> 이 문서만을 기반으로 Claude Code가 개발 착수부터 스토어 출시까지 진행할 수 있도록 설계되었습니다.  
> 수치 밸런스는 개발 후 플레이테스트를 통해 조정 필요.
