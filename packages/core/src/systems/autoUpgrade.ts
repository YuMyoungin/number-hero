import type { GameState, UpgradeType, AutoUpgradePriority } from '../types/index.js';
import { getUpgradeCost } from '../data/upgrades.js';

/**
 * 자동 강화 로직
 * 조건: state.settings.autoUpgrade === true
 * AND: prestige 상점의 auto_upgrade_unlock > 0
 * 골드의 10%까지만 자동 소비 (한 틱에 1번만)
 * 반환: 구매한 UpgradeType 또는 null
 */
export function autoUpgradeTick(state: GameState): UpgradeType | null {
  if (!state.settings.autoUpgrade) return null;

  const autoUpgradeLevel = state.prestige.upgrades['auto_upgrade_unlock'] ?? 0;
  if (autoUpgradeLevel <= 0) return null;

  const maxSpend = state.gold.mul(0.1);
  const priority: AutoUpgradePriority = state.settings.autoUpgradePriority ?? 'balanced';

  const upgradeTypes: UpgradeType[] = getUpgradeOrder(priority, state);

  for (const type of upgradeTypes) {
    const level = state.upgrades[type];
    const cost = getUpgradeCost(type, level);

    if (state.gold.gte(cost) && cost.lte(maxSpend)) {
      return type;
    }
  }

  return null;
}

function getUpgradeOrder(priority: AutoUpgradePriority, state: GameState): UpgradeType[] {
  switch (priority) {
    case 'attack':
      return ['attackPower', 'attackSpeed', 'goldGain'];
    case 'speed':
      return ['attackSpeed', 'attackPower', 'goldGain'];
    case 'gold':
      return ['goldGain', 'attackPower', 'attackSpeed'];
    case 'balanced':
    default:
      // 가장 저렴한 것부터 (현재 레벨 기준 비용 정렬)
      return (['attackPower', 'attackSpeed', 'goldGain'] as UpgradeType[]).sort((a, b) => {
        const costA = getUpgradeCost(a, state.upgrades[a]);
        const costB = getUpgradeCost(b, state.upgrades[b]);
        return costA.cmp(costB);
      });
  }
}
