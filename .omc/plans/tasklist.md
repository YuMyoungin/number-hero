# 숫자 용사 (Number Hero) — 전체 작업 목록

> Context 절약을 위해 각 태스크를 독립적·소단위로 분리함.
> 상태: `[ ]` 미완 / `[x]` 완료 / `[-]` 스킵

---

## Phase 0: 프로젝트 초기 세팅 ✅ 완료

### [x] T-001: dev 브랜치 & 브랜치 전략 세팅
### [x] T-002: pnpm 워크스페이스 루트 설정
### [x] T-003: packages/core 디렉토리 & package.json
### [x] T-004: packages/web 디렉토리 & Vite 초기화
### [x] T-005: ESLint + Prettier 설정
### [x] T-006: Vitest 설정 (core 패키지)

---

## Phase 1: Core — 기반 유틸 & 타입 ✅ 완료 (67 테스트 통과)

### [x] T-011: 공통 TypeScript 타입 정의 — `types/index.ts`
### [x] T-012: 숫자 포맷팅 유틸 — `utils/format.ts` (한국어/영어)
### [x] T-013: Era 1 몬스터 데이터 — `data/monsters.ts` (Stage 1~100)
### [x] T-014: 강화 비용/효과 계산 — `data/upgrades.ts`

## Phase 1: Core — 상태 관리 ✅ 완료

### [x] T-021: Zustand 스토어 — `store/gameStore.ts`
### [x] T-022: 강화 액션 — `store/actions/upgradeActions.ts`
### [x] T-023: 스테이지 진행 액션 — `store/actions/stageActions.ts`

## Phase 1: Core — 게임 엔진 ✅ 완료

### [x] T-031: 전투 시스템 — `systems/combat.ts`
### [x] T-032: 게임 루프 — `engine/gameLoop.ts` (100ms, 10틱/초)
### [x] T-033: 오프라인 보상 — `systems/offlineRewards.ts` (최대 24h, 효율 0.5)

## Phase 1: Core — 저장 시스템 ✅ 완료

### [x] T-041: StorageAdapter 인터페이스 — `store/persistence/index.ts`
### [x] T-042: 자동 저장 (5초 디바운스) — `store/persistence/autoSave.ts`
### [x] T-043: Base64 내보내기/가져오기 — `store/persistence/importExport.ts`

---

## Phase 2: Core — 핵심 시스템 ✅ 완료 (160 테스트 통과)

### [x] T-051: 한계돌파 — `systems/limitBreak.ts` (조건: DPS≥HP×100, 최대 500스테이지 스킵)
### [x] T-052: 명성 시스템 — `systems/prestige.ts` (소프트 리셋, 포인트 계산, 배율)
### [x] T-053: 명성 상점 — `systems/prestigeShop.ts` (10종 영구 강화)
### [x] T-054: 용사 시스템 — `systems/heroes.ts` (용사 1~4, 패시브 누적)
### [x] T-055: 스킬 시스템 — `systems/skills.ts` (기본 4개, 쿨타임 관리)
### [x] T-056: 업적 시스템 — `systems/achievements.ts` (스테이지 9개 + 전투 5개)

---

## Phase 3: Web — UI 구현 ✅ 완료 (빌드 성공, TypeScript 에러 0)

### [x] T-061: 메인 레이아웃 & 전역 스타일 — `styles/global.css` + `App.tsx`
### [x] T-062: 전투 화면 — `screens/BattleScreen.tsx`
### [x] T-063: 강화 패널 — `components/UpgradePanel.tsx` ([+1][×10] 버튼)
### [x] T-064: 스탯 헤더 — `components/StatsHeader.tsx` (스테이지, 골드)
### [x] T-065: 한계돌파 버튼 — `components/LimitBreakButton.tsx` (조건 충족 시 빛남)
### [x] T-066: 명성 화면 — `screens/PrestigeScreen.tsx` (상점 포함)
### [x] T-067: 용사 화면 — `screens/HeroScreen.tsx` (패시브 누적 표시)
### [x] T-068: 업적 화면 — `screens/AchievementScreen.tsx` (카테고리 필터)
### [x] T-069: 스킬 바 — `components/SkillBar.tsx` (쿨타임 오버레이)
### [x] T-070: 오프라인 보상 모달 — `components/OfflineRewardModal.tsx`
### [x] T-072: localStorage 어댑터 — `storage/localStorageAdapter.ts`
### [x] T-081: 데미지 플로팅 — `components/DamageFloat.tsx` (초당 최대 2개)
### [x] T-082: 한계돌파 CSS 애니메이션 — flash 효과 포함
### [x] T-084: Vite 빌드 성공 — dist/ 220KB (gzip 67KB)

> T-071(설정 화면), T-083(i18n) 는 Phase 5로 이연

---

## Phase 4: Mobile (React Native + Expo) ✅ 완료 (TypeScript 에러 0)

### [x] T-091: Expo 초기화 — package.json, app.json, tsconfig.json, babel.config.js
### [x] T-092: AsyncStorage 어댑터 — `src/storage/asyncStorageAdapter.ts`
### [x] T-093: AppState 훅 — `src/hooks/useAppState.ts` (백그라운드/포그라운드)
### [x] T-094: 모바일 전투 화면 — `src/screens/BattleScreen.tsx` (ScrollView)
### [x] T-095: 용사/업적/명성 화면 포팅 — FlatList, ScrollView 기반
### [x] T-096: React Navigation 탭 — `App.tsx` (createBottomTabNavigator)
### [x] T-097: 내보내기 — expo-clipboard (exportSave/importSave)
### [x] T-098: EAS Build 설정 — `eas.json` (development/preview/production)

---

## Phase 5: 콘텐츠 확장 ✅ 완료 (170 테스트 통과, 빌드 성공)

### [x] T-101: 몬스터 Era 2, 3 — Stage 101~500 (Era2: 기사~신화입구, Era3: 신화~무한)
### [x] T-102: 용사 5~10 — ice/fire/dark/light/thunder/star (명성 조건 기반 해금)
### [x] T-103: 스킬 6개 추가 — time_warp, hero_call, darkness_nova, star_explosion, infinite_blade, prestige_echo
### [x] T-104: 업적 30개로 확장 — 골드(5) + 강화(4) + 명성(4) 카테고리 추가
### [x] T-105: 자동 강화 시스템 — `systems/autoUpgrade.ts`, 골드 10% 상한, 4가지 우선순위

---

## Phase 5: QA & 배포

### [ ] T-111: 밸런스 테스트 (스테이지 1~100 플레이스루)
### [ ] T-112: 세이브 마이그레이션 테스트
### [ ] T-113: 성능 최적화 체크
### [ ] T-114: 웹 배포 (Vercel)
### [ ] T-115: Google Play / App Store 출시 준비

---

## 버그 수정 이력

### BUG-001 ✅: Stage 500 이후 진행 불가
- **원인**: `getThemeForStage`가 501+ 스테이지를 처리 안 해 "무한 야수" 고정
- **수정**: Era 4+ 로직 추가 — Era 3 테마를 순환하며 `초월/신성/절대/근원...` 접두사 부여
- **파일**: `packages/core/src/data/monsters.ts`

### BUG-002 ✅: 용사 효과 미적용 (DPS에 반영 안 됨)
- **원인**: `calculateTotalDPS`가 용사 패시브 보너스를 전혀 사용하지 않음
- **수정**: `getTotalPassiveBonus(unlockedIds)` 결과를 DPS 계산에 곱함
- **파일**: `packages/core/src/systems/combat.ts`

### BUG-003 ✅: 업적 보상 미적용 (DPS/골드에 반영 안 됨)
- **원인**: `getAchievementMultipliers`가 존재하지만 전투 계산에 연결되지 않음
- **수정**: `calculateTotalDPS`와 `calculateMonsterGold`에 업적/스킬 버프 배율 추가
- **파일**: `packages/core/src/systems/combat.ts`

### BUG-004 ✅: 강화 버튼 ×100, ×1000 없음
- **수정**: 웹/모바일 UpgradePanel 양쪽에 ×100, ×1000 버튼 추가
- **파일**: `packages/web/src/components/UpgradePanel.tsx`, `packages/mobile/src/components/UpgradePanel.tsx`

---

## 전체 진행 현황

| Phase | 상태 | 테스트 |
|-------|------|--------|
| 0 프로젝트 셋업 | ✅ 완료 | — |
| 1 Core 로직 | ✅ 완료 | 67개 통과 |
| 2 핵심 시스템 | ✅ 완료 | 160개 통과 |
| 3 Web UI | ✅ 완료 | 빌드 성공 (229KB) |
| 4 Mobile App | ✅ 완료 | TS 에러 0 |
| 5 콘텐츠 확장 | ✅ 완료 | 170개 통과 |
| 5 QA & 배포 | 🔲 미완 | — |
| 버그 수정 4건 | ✅ 완료 | 170개 유지 |

---

*마지막 업데이트: BUG-001~004 수정 완료*
