import Decimal from 'break_infinity.js';
import type { GameState } from '../types/index.js';
import { getUpgradeValue } from '../data/upgrades.js';
import { getTotalPassiveBonus } from './heroes.js';
import { getAchievementMultipliers } from './achievements.js';

/**
 * Calculates the total DPS including:
 * - Upgrade values (attackPower × attackSpeed)
 * - Active hero base stats
 * - All unlocked hero passive bonuses
 * - Prestige multiplier
 * - Achievement attack multiplier
 */
export function calculateTotalDPS(state: GameState): Decimal {
  const attackPowerValue = getUpgradeValue('attackPower', state.upgrades.attackPower);
  const attackSpeedValue = getUpgradeValue('attackSpeed', state.upgrades.attackSpeed);
  const prestigeMultiplier = new Decimal(1.5).pow(state.prestige.count);

  // Hero passive bonuses (accumulated from all unlocked heroes)
  const passive = getTotalPassiveBonus(state.heroes.unlockedIds);
  const heroAttackMul = new Decimal(1 + passive.attackPowerBonus);
  const heroSpeedMul = new Decimal(1 + passive.attackSpeedBonus);

  // Achievement attack multiplier
  const { attackMultiplier } = getAchievementMultipliers(state.achievements.completed);

  // Skill DPS buff (active buffs)
  let skillDpsMul = new Decimal(1);
  for (const buff of state.skills.activeBuffs) {
    if (buff.type === 'dps_multiplier') {
      skillDpsMul = skillDpsMul.mul(buff.value);
    }
  }

  return attackPowerValue
    .mul(attackSpeedValue)
    .mul(prestigeMultiplier)
    .mul(heroAttackMul)
    .mul(heroSpeedMul)
    .mul(attackMultiplier)
    .mul(skillDpsMul);
}

/**
 * Calculates gold gained from killing a monster at the current stage.
 * Includes hero gold bonus, upgrade goldGain, prestige multiplier,
 * achievement gold multiplier, and skill gold buff.
 */
export function calculateMonsterGold(state: GameState): Decimal {
  const stage = state.combat.currentStage;
  const isBoss = state.combat.isBossFight;

  const baseGold = new Decimal(10).mul(new Decimal(1.15).pow(stage));
  const goldFromMonster = isBoss ? baseGold.mul(10) : baseGold;
  const goldGainMultiplier = getUpgradeValue('goldGain', state.upgrades.goldGain);
  const prestigeMultiplier = new Decimal(1.5).pow(state.prestige.count);

  // Hero gold passive bonus
  const passive = getTotalPassiveBonus(state.heroes.unlockedIds);
  const heroGoldMul = new Decimal(1 + passive.goldBonus);

  // Achievement gold multiplier
  const { goldMultiplier: achGoldMul } = getAchievementMultipliers(state.achievements.completed);

  // Skill gold buff
  let skillGoldMul = new Decimal(1);
  for (const buff of state.skills.activeBuffs) {
    if (buff.type === 'gold_multiplier') {
      skillGoldMul = skillGoldMul.mul(buff.value);
    }
  }

  return goldFromMonster
    .mul(goldGainMultiplier)
    .mul(prestigeMultiplier)
    .mul(heroGoldMul)
    .mul(achGoldMul)
    .mul(skillGoldMul);
}

export interface CombatTickResult {
  monsterHP?: Decimal;
  monsterDied: boolean;
  goldEarned?: Decimal;
}

/**
 * Processes a single combat tick.
 * Returns updated monster HP and whether the monster died.
 */
export function combatTick(deltaSeconds: number, state: GameState): CombatTickResult {
  const dps = calculateTotalDPS(state);
  const damage = dps.mul(deltaSeconds);
  const newHP = state.combat.currentMonster.currentHP.sub(damage);

  if (newHP.lte(0)) {
    const goldEarned = calculateMonsterGold(state);
    return { monsterDied: true, goldEarned };
  }

  return { monsterHP: newHP, monsterDied: false };
}
