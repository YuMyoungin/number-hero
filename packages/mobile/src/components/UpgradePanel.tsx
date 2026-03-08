import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { useGameStore, formatNumber, getUpgradeCost } from '@numberhero/core';
import type { UpgradeType } from '@numberhero/core';
import { colors } from '../styles/colors';

interface UpgradeRowProps {
  type: UpgradeType;
  label: string;
  icon: string;
}

const UpgradeRow: React.FC<UpgradeRowProps> = ({ type, label, icon }) => {
  const level = useGameStore((s) => s.upgrades[type]);
  const gold = useGameStore((s) => s.gold);
  const buyUpgrade = useGameStore((s) => s.buyUpgrade);

  const cost1 = getUpgradeCost(type, level);
  const cost10 = Array.from({ length: 10 }, (_, i) => getUpgradeCost(type, level + i))
    .reduce((acc, c) => acc.add(c));
  const cost100 = Array.from({ length: 100 }, (_, i) => getUpgradeCost(type, level + i))
    .reduce((acc, c) => acc.add(c));
  const cost1000 = Array.from({ length: 1000 }, (_, i) => getUpgradeCost(type, level + i))
    .reduce((acc, c) => acc.add(c));

  const canAfford1 = gold.gte(cost1);
  const canAfford10 = gold.gte(cost10);
  const canAfford100 = gold.gte(cost100);
  const canAfford1000 = gold.gte(cost1000);

  const handleBuy = (times: number) => {
    for (let i = 0; i < times; i++) {
      buyUpgrade(type);
    }
  };

  return (
    <View style={styles.row}>
      <View style={styles.info}>
        <View style={styles.titleRow}>
          <Text style={styles.icon}>{icon}</Text>
          <Text style={styles.label}>{label}</Text>
          <Text style={styles.level}>Lv.{level}</Text>
        </View>
        <View style={styles.costRow}>
          <Text style={styles.costLabel}>비용: </Text>
          <Text style={[styles.cost, { color: canAfford1 ? colors.accentGold : colors.danger }]}>
            {formatNumber(cost1)}
          </Text>
        </View>
      </View>
      <View style={styles.buttons}>
        <TouchableOpacity
          style={[styles.btn, canAfford1 ? styles.btnActive : styles.btnDisabled]}
          onPress={() => handleBuy(1)}
          disabled={!canAfford1}
        >
          <Text style={[styles.btnText, !canAfford1 && styles.btnTextDisabled]}>+1</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.btn, canAfford10 ? styles.btnActive : styles.btnDisabled]}
          onPress={() => handleBuy(10)}
          disabled={!canAfford10}
        >
          <Text style={[styles.btnText, !canAfford10 && styles.btnTextDisabled]}>×10</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.btn, canAfford100 ? styles.btnActive : styles.btnDisabled]}
          onPress={() => handleBuy(100)}
          disabled={!canAfford100}
        >
          <Text style={[styles.btnText, !canAfford100 && styles.btnTextDisabled]}>×100</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.btn, canAfford1000 ? styles.btnActive : styles.btnDisabled]}
          onPress={() => handleBuy(1000)}
          disabled={!canAfford1000}
        >
          <Text style={[styles.btnText, !canAfford1000 && styles.btnTextDisabled]}>×1000</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const UPGRADES: { type: UpgradeType; label: string; icon: string }[] = [
  { type: 'attackPower', label: '공격력', icon: '⚔️' },
  { type: 'attackSpeed', label: '공격속도', icon: '🌪️' },
  { type: 'goldGain', label: '골드획득', icon: '💰' },
];

const UpgradePanel: React.FC = () => {
  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerText}>강화</Text>
      </View>
      {UPGRADES.map((u) => (
        <UpgradeRow key={u.type} type={u.type} label={u.label} icon={u.icon} />
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.card,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
    marginHorizontal: 12,
  },
  header: {
    padding: 8,
    paddingHorizontal: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    backgroundColor: 'rgba(255,255,255,0.03)',
  },
  headerText: {
    fontSize: 12,
    color: colors.textSecondary,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  info: {
    flex: 1,
    gap: 3,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  icon: {
    fontSize: 14,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  level: {
    fontSize: 12,
    color: colors.accentOrange,
    fontWeight: '700',
  },
  costRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  costLabel: {
    fontSize: 11,
    color: colors.textSecondary,
  },
  cost: {
    fontSize: 12,
    fontWeight: '600',
  },
  buttons: {
    flexDirection: 'row',
    gap: 6,
  },
  btn: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 6,
    minWidth: 40,
    alignItems: 'center',
  },
  btnActive: {
    backgroundColor: colors.accentOrange,
  },
  btnDisabled: {
    backgroundColor: 'rgba(255,255,255,0.06)',
  },
  btnText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  btnTextDisabled: {
    color: 'rgba(255,255,255,0.3)',
  },
});

export default UpgradePanel;
