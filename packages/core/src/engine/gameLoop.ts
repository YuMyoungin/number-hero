import { useGameStore } from '../store/gameStore.js';
import { combatTick } from '../systems/combat.js';
import { autoUpgradeTick } from '../systems/autoUpgrade.js';

const TICK_INTERVAL_MS = 100;

export type GameLoopCallback = () => void;

export class GameLoop {
  private intervalId: ReturnType<typeof setInterval> | null = null;
  private lastTickTime: number = 0;
  private isRunning: boolean = false;

  private onBackgroundCallback: GameLoopCallback | null = null;
  private onForegroundCallback: GameLoopCallback | null = null;

  constructor() {
    this.tick = this.tick.bind(this);
  }

  /**
   * Starts the game loop at 10 ticks per second (100ms intervals).
   */
  start(): void {
    if (this.isRunning) {
      return;
    }
    this.isRunning = true;
    this.lastTickTime = Date.now();
    this.intervalId = setInterval(() => this.tick(), TICK_INTERVAL_MS);
  }

  /**
   * Stops the game loop.
   */
  stop(): void {
    if (!this.isRunning) {
      return;
    }
    this.isRunning = false;
    if (this.intervalId !== null) {
      clearInterval(this.intervalId);
      this.intervalId = null;
    }
  }

  /**
   * Processes a single game tick.
   * @param deltaOverride - Optional delta in seconds (for testing or manual ticks)
   */
  tick(deltaOverride?: number): void {
    const now = Date.now();
    const deltaSeconds = deltaOverride ?? (now - this.lastTickTime) / 1000;
    this.lastTickTime = now;

    const store = useGameStore.getState();
    const result = combatTick(deltaSeconds, store);

    if (result.monsterDied) {
      store.handleMonsterDeath();
    } else if (result.monsterHP !== undefined) {
      store.setCurrentMonsterHP(result.monsterHP);
    }

    // Auto upgrade tick
    const upgradeType = autoUpgradeTick(store);
    if (upgradeType !== null) {
      store.buyUpgrade(upgradeType);
    }

    store.updateLastActiveTime();
  }

  /**
   * Called when the app goes to the background.
   * Stops the loop and triggers optional callback.
   */
  onBackground(): void {
    this.stop();
    if (this.onBackgroundCallback) {
      this.onBackgroundCallback();
    }
  }

  /**
   * Called when the app returns to the foreground.
   * Restarts the loop and triggers optional callback.
   */
  onForeground(): void {
    this.start();
    if (this.onForegroundCallback) {
      this.onForegroundCallback();
    }
  }

  /**
   * Registers a callback for when the app goes to background.
   */
  setOnBackground(callback: GameLoopCallback): void {
    this.onBackgroundCallback = callback;
  }

  /**
   * Registers a callback for when the app comes to foreground.
   */
  setOnForeground(callback: GameLoopCallback): void {
    this.onForegroundCallback = callback;
  }

  get running(): boolean {
    return this.isRunning;
  }
}

export const gameLoop = new GameLoop();
