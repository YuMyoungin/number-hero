import Decimal from 'break_infinity.js';
import type { GameState } from '../../types/index.js';
import type { StorageAdapter } from './index.js';
import { SAVE_KEY } from './index.js';

/**
 * Serializes Decimal fields to plain objects for JSON storage.
 */
function serializeState(state: GameState): Record<string, unknown> {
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
 * Restores Decimal fields from the plain parsed object.
 */
function deserializeState(raw: Record<string, unknown>): Partial<GameState> {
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

export async function saveGame(
  state: GameState,
  adapter: StorageAdapter,
): Promise<void> {
  const serialized = serializeState(state);
  const json = JSON.stringify(serialized);
  await adapter.setItem(SAVE_KEY, json);
}

export async function loadGame(
  adapter: StorageAdapter,
): Promise<Partial<GameState> | null> {
  const json = await adapter.getItem(SAVE_KEY);
  if (!json) {
    return null;
  }

  try {
    const raw = JSON.parse(json) as Record<string, unknown>;
    return deserializeState(raw);
  } catch {
    return null;
  }
}

/**
 * Creates a debounced auto-save function that waits 5 seconds after the last call.
 */
export function createAutoSave(adapter: StorageAdapter): (state: GameState) => void {
  let timer: ReturnType<typeof setTimeout> | null = null;

  return (state: GameState): void => {
    if (timer !== null) {
      clearTimeout(timer);
    }
    timer = setTimeout(() => {
      void saveGame(state, adapter);
      timer = null;
    }, 5000);
  };
}
