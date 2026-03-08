import Decimal from 'break_infinity.js';
import type { GameState } from '../types/index.js';
import { calculateTotalDPS } from './combat.js';
import { getUpgradeValue } from '../data/upgrades.js';

const MAX_OFFLINE_MS = 86400000; // 24 hours
const OFFLINE_EFFICIENCY = 0.5;

/**
 * Calculates offline gold rewards for the elapsed time.
 *
 * Formula: DPS × elapsed_seconds × goldGainMultiplier × offlineEfficiency
 * Capped at 24 hours.
 */
export function calculateOfflineRewards(elapsedMs: number, state: GameState): Decimal {
  const cappedMs = Math.min(elapsedMs, MAX_OFFLINE_MS);
  const elapsedSeconds = cappedMs / 1000;

  const dps = calculateTotalDPS(state);
  const goldGainMultiplier = getUpgradeValue('goldGain', state.upgrades.goldGain);

  return dps.mul(elapsedSeconds).mul(goldGainMultiplier).mul(OFFLINE_EFFICIENCY);
}
