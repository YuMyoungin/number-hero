import Decimal from 'break_infinity.js';
import type { UpgradeType } from '../types/index.js';

export interface UpgradeConfig {
  baseCost: number;
  costMultiplier: number;
  effectMultiplier: number;
  baseValue: number;
}

export const UPGRADE_CONFIGS: Record<UpgradeType, UpgradeConfig> = {
  attackPower: {
    baseCost: 10,
    costMultiplier: 1.07,
    effectMultiplier: 1.15,
    baseValue: 1,
  },
  attackSpeed: {
    baseCost: 25,
    costMultiplier: 1.08,
    effectMultiplier: 1.10,
    baseValue: 1,
  },
  goldGain: {
    baseCost: 15,
    costMultiplier: 1.075,
    effectMultiplier: 1.12,
    baseValue: 1,
  },
};

/**
 * cost(level) = base_cost × (cost_multiplier ^ level)
 */
export function getUpgradeCost(type: UpgradeType, level: number): Decimal {
  const config = UPGRADE_CONFIGS[type];
  return new Decimal(config.baseCost).mul(
    new Decimal(config.costMultiplier).pow(level),
  );
}

/**
 * Returns the multiplier value at the given level.
 * value(level) = baseValue × (effectMultiplier ^ level)
 */
export function getUpgradeValue(type: UpgradeType, level: number): Decimal {
  const config = UPGRADE_CONFIGS[type];
  return new Decimal(config.baseValue).mul(
    new Decimal(config.effectMultiplier).pow(level),
  );
}
