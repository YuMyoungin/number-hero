# 숫자 용사 (Number Hero) — Development Guidelines

## Project Overview
방치형(Idle) / 증분(Incremental) RPG 모바일 게임
- 플랫폼: Android / iOS (React Native + Expo) + Web (React + Vite)
- 언어: TypeScript (monorepo)
- 핵심 패키지: @numberhero/core (공유 게임 로직)

## Branch Strategy
- **Default base branch: `dev`** (NOT `main`)
- All PRs must target `dev` branch
- Feature branches: `feat/<feature-name>`
- Bug fixes: `fix/<bug-name>`
- Always create worktrees from `dev`: `git worktree add <path> -b <branch> dev`

## PR Creation
```
gh pr create --base dev ...
```

## Commit Convention
- Use Korean or English for commit messages
- Format: `type(scope): description`
- Types: feat, fix, refactor, test, docs, chore, style

## Architecture
```
packages/
├── core/          ← 게임 로직 (platform-agnostic TypeScript)
│   └── src/
│       ├── engine/    게임 루프, 타이머
│       ├── systems/   combat, upgrade, prestige 등
│       ├── data/      게임 데이터 상수
│       ├── store/     상태관리 (Zustand)
│       └── utils/     숫자 포맷팅 등
├── web/           ← React + Vite 웹앱
└── mobile/        ← React Native + Expo 앱
```

## Tech Stack
- Package manager: pnpm (workspaces)
- Web: React + Vite + TypeScript
- Mobile: React Native + Expo + TypeScript
- State: Zustand
- Tests: Vitest
- Lint: ESLint + Prettier

## Key Game Systems
1. Combat: 자동 전투, 몬스터 처치
2. Upgrade: 공격력/체력/재생 3가지 강화
3. Limit Break (한계돌파): 폭발적 성장 (수천 배)
4. Prestige (명성): 소프트 리셋 시스템
5. Offline Rewards: 최대 24시간 오프라인 보상

## Agent Workflow
이 프로젝트는 oh-my-claudecode 방법론을 따릅니다.

### Key Commands
- `plan`: 구현 계획 수립 (plan → prd → exec → verify → fix)
- `autopilot`: 아이디어에서 동작하는 코드까지 전체 자동 실행
- `ralph`: 완료 보장 반복 루프 (verify/fix 포함)
- `team`: 멀티 에이전트 병렬 실행

### Specialized Agents
- **analyst**: 요구사항 분석, acceptance criteria 도출
- **architect**: 코드 분석, 아키텍처 조언 (READ-ONLY)
- **planner**: 구현 계획 수립 (인터뷰 → 플랜 → 확인)
- **executor**: 코드 구현 전담
- **verifier**: 증거 기반 완료 검증
- **critic**: 계획/코드 품질 게이트
- **code-reviewer**: 코드 리뷰 (SOLID, 보안, 성능)
- **qa-tester**: tmux 기반 인터랙티브 테스트
- **debugger**: 버그 진단 및 수정

## .omc/ State Directory
- `.omc/plans/` — 작업 계획 파일
- `.omc/handoffs/` — 스테이지 간 핸드오프 문서
- `.omc/state/` — 런타임 상태
- `.omc/specs/` — 사양 문서
- `.omc/drafts/` — 초안
