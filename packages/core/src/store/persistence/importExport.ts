import Decimal from 'break_infinity.js';
import type { GameState } from '../../types/index.js';

/**
 * Serializes Decimal fields to strings for JSON encoding.
 */
function serializeForExport(state: GameState): Record<string, unknown> {
  return {
    ...state,
    gold: state.gold.toString(),
    combat: {
      ...state.combat,
      currentMonster: {
        ...state.combat.currentMonster,
        maxHP: state.combat.currentMonster.maxHP.toString(),
        currentHP: state.combat.currentMonster.currentHP.toString(),
      },
    },
  };
}

/**
 * Restores Decimal fields from parsed export data.
 */
function deserializeFromImport(raw: Record<string, unknown>): Partial<GameState> {
  const result = { ...raw } as Record<string, unknown>;

  if (typeof result.gold === 'string') {
    result.gold = new Decimal(result.gold);
  }

  if (result.combat && typeof result.combat === 'object') {
    const combat = { ...(result.combat as Record<string, unknown>) };
    if (combat.currentMonster && typeof combat.currentMonster === 'object') {
      const monster = { ...(combat.currentMonster as Record<string, unknown>) };
      if (typeof monster.maxHP === 'string') {
        monster.maxHP = new Decimal(monster.maxHP);
      }
      if (typeof monster.currentHP === 'string') {
        monster.currentHP = new Decimal(monster.currentHP);
      }
      combat.currentMonster = monster;
    }
    result.combat = combat;
  }

  return result as Partial<GameState>;
}

/**
 * Exports game state as a base64-encoded string.
 * Uses Buffer for proper UTF-8 handling (emoji support).
 */
export function exportSave(state: GameState): string {
  const serialized = serializeForExport(state);
  const json = JSON.stringify(serialized);
  return Buffer.from(json, 'utf-8').toString('base64');
}

/**
 * Imports game state from a base64-encoded string.
 * Uses Buffer for proper UTF-8 handling (emoji support).
 */
export function importSave(encoded: string): Partial<GameState> {
  const json = Buffer.from(encoded, 'base64').toString('utf-8');
  const raw = JSON.parse(json) as Record<string, unknown>;
  return deserializeFromImport(raw);
}
