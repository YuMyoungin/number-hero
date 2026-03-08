import type { GameState, UpgradeType } from '../../types/index.js';
import { getUpgradeCost } from '../../data/upgrades.js';
import { useGameStore } from '../gameStore.js';

/**
 * Checks if the player can afford the next level of the given upgrade.
 */
export function canAffordUpgrade(state: GameState, type: UpgradeType): boolean {
  const level = state.upgrades[type];
  const cost = getUpgradeCost(type, level);
  return state.gold.gte(cost);
}

/**
 * Buys one level of the given upgrade from the store.
 * Deducts gold and increments the upgrade level if affordable.
 */
export function buyUpgrade(type: UpgradeType): void {
  useGameStore.getState().buyUpgrade(type);
}
