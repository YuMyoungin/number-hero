import { describe, it, expect } from 'vitest';
import Decimal from 'break_infinity.js';
import { getUpgradeCost, getUpgradeValue, UPGRADE_CONFIGS } from './upgrades.js';

describe('getUpgradeCost', () => {
  it('returns base cost at level 0', () => {
    expect(getUpgradeCost('attackPower', 0).toNumber()).toBeCloseTo(10);
    expect(getUpgradeCost('attackSpeed', 0).toNumber()).toBeCloseTo(25);
    expect(getUpgradeCost('goldGain', 0).toNumber()).toBeCloseTo(15);
  });

  it('applies multiplier correctly at level 1', () => {
    // attackPower: 10 × 1.07^1 = 10.7
    expect(getUpgradeCost('attackPower', 1).toNumber()).toBeCloseTo(10.7);
    // attackSpeed: 25 × 1.08^1 = 27
    expect(getUpgradeCost('attackSpeed', 1).toNumber()).toBeCloseTo(27);
    // goldGain: 15 × 1.075^1 = 16.125
    expect(getUpgradeCost('goldGain', 1).toNumber()).toBeCloseTo(16.125);
  });

  it('costs scale exponentially', () => {
    const level0 = getUpgradeCost('attackPower', 0);
    const level10 = getUpgradeCost('attackPower', 10);
    expect(level10.gt(level0)).toBe(true);
    // 10 × 1.07^10 ≈ 19.67
    expect(level10.toNumber()).toBeCloseTo(10 * Math.pow(1.07, 10));
  });

  it('returns Decimal type', () => {
    const cost = getUpgradeCost('attackPower', 5);
    expect(cost).toBeInstanceOf(Decimal);
  });
});

describe('getUpgradeValue', () => {
  it('returns base value at level 0', () => {
    expect(getUpgradeValue('attackPower', 0).toNumber()).toBeCloseTo(1);
    expect(getUpgradeValue('attackSpeed', 0).toNumber()).toBeCloseTo(1);
    expect(getUpgradeValue('goldGain', 0).toNumber()).toBeCloseTo(1);
  });

  it('applies effect multiplier correctly at level 1', () => {
    // attackPower: 1 × 1.15^1 = 1.15
    expect(getUpgradeValue('attackPower', 1).toNumber()).toBeCloseTo(1.15);
    // attackSpeed: 1 × 1.10^1 = 1.10
    expect(getUpgradeValue('attackSpeed', 1).toNumber()).toBeCloseTo(1.10);
    // goldGain: 1 × 1.12^1 = 1.12
    expect(getUpgradeValue('goldGain', 1).toNumber()).toBeCloseTo(1.12);
  });

  it('scales exponentially', () => {
    const level0 = getUpgradeValue('attackPower', 0);
    const level10 = getUpgradeValue('attackPower', 10);
    expect(level10.gt(level0)).toBe(true);
    expect(level10.toNumber()).toBeCloseTo(Math.pow(1.15, 10));
  });

  it('returns Decimal type', () => {
    const value = getUpgradeValue('goldGain', 3);
    expect(value).toBeInstanceOf(Decimal);
  });
});

describe('UPGRADE_CONFIGS', () => {
  it('has all required upgrade types', () => {
    expect(UPGRADE_CONFIGS).toHaveProperty('attackPower');
    expect(UPGRADE_CONFIGS).toHaveProperty('attackSpeed');
    expect(UPGRADE_CONFIGS).toHaveProperty('goldGain');
  });
});
