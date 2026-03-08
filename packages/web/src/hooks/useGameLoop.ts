import { useEffect, useRef } from 'react';
import { gameLoop, calculateOfflineRewards, useGameStore } from '@numberhero/core';
import { saveGame, createAutoSave } from '@numberhero/core';
import { localStorageAdapter } from '../storage/localStorageAdapter';

interface UseGameLoopOptions {
  onOfflineReward?: (goldAmount: string, elapsedSeconds: number) => void;
}

export function useGameLoop(options: UseGameLoopOptions = {}): void {
  const autoSaveRef = useRef<((state: ReturnType<typeof useGameStore.getState>) => void) | null>(null);

  useEffect(() => {
    const autoSave = createAutoSave(localStorageAdapter);
    autoSaveRef.current = autoSave;

    // visibility 변화 감지
    const handleVisibilityChange = () => {
      if (document.hidden) {
        // 백그라운드: 루프 정지 + 저장
        gameLoop.onBackground();
        const currentState = useGameStore.getState();
        void saveGame(currentState, localStorageAdapter);
      } else {
        // 포그라운드: 오프라인 보상 계산
        const currentState = useGameStore.getState();
        const now = Date.now();
        const elapsedMs = now - currentState.lastActiveTime;

        if (elapsedMs > 5000) {
          // 5초 이상 자리 비움이어야 오프라인 보상 적용
          const offlineGold = calculateOfflineRewards(elapsedMs, currentState);
          if (offlineGold.gt(0)) {
            currentState.applyOfflineRewards(offlineGold);
            if (options.onOfflineReward) {
              options.onOfflineReward(offlineGold.toString(), Math.floor(elapsedMs / 1000));
            }
          }
        }

        gameLoop.onForeground();
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);

    // Zustand 구독: 상태 변화 시 자동 저장
    const unsubscribe = useGameStore.subscribe((state) => {
      autoSave(state);
    });

    // 게임 루프 시작
    gameLoop.start();

    return () => {
      gameLoop.stop();
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      unsubscribe();

      // 언마운트 시 저장
      const finalState = useGameStore.getState();
      void saveGame(finalState, localStorageAdapter);
    };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
}
