import { useGameStore } from '../gameStore.js';

/**
 * Advances the current stage by 1 and spawns a new monster.
 * Boss fights occur on stages divisible by 10.
 */
export function advanceStage(): void {
  useGameStore.getState().advanceStage();
}
