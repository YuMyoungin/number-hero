import { useEffect, useRef } from 'react';
import { AppState, AppStateStatus } from 'react-native';
import { gameLoop, useGameStore, calculateOfflineRewards } from '@numberhero/core';
import { saveGame } from '@numberhero/core';
import { asyncStorageAdapter } from '../storage/asyncStorageAdapter';

interface UseAppStateOptions {
  onOfflineReward?: (goldAmount: string, elapsedSeconds: number) => void;
}

export function useAppState({ onOfflineReward }: UseAppStateOptions = {}) {
  const appStateRef = useRef<AppStateStatus>(AppState.currentState);

  useEffect(() => {
    const subscription = AppState.addEventListener('change', (nextAppState) => {
      const prev = appStateRef.current;
      appStateRef.current = nextAppState;

      if (prev === 'active' && nextAppState.match(/inactive|background/)) {
        // 백그라운드 전환
        gameLoop.onBackground();
        const state = useGameStore.getState();
        void saveGame(state, asyncStorageAdapter);
      } else if (prev.match(/inactive|background/) && nextAppState === 'active') {
        // 포그라운드 복귀
        const state = useGameStore.getState();
        const lastActive = state.lastActiveTime;
        const elapsedMs = Date.now() - lastActive;

        if (elapsedMs > 5000) {
          const offlineGold = calculateOfflineRewards(elapsedMs, state);
          if (offlineGold.gt(0)) {
            state.applyOfflineRewards(offlineGold);
            onOfflineReward?.(offlineGold.toString(), Math.floor(elapsedMs / 1000));
          }
        }

        gameLoop.onForeground();
      }
    });

    return () => subscription.remove();
  }, [onOfflineReward]);
}
