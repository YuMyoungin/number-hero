import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useGameStore, formatNumber } from '@numberhero/core';
import { colors } from '../styles/colors';

const MonsterDisplay: React.FC = () => {
  const monster = useGameStore((s) => s.combat.currentMonster);
  const isBoss = useGameStore((s) => s.combat.isBossFight);

  const hpRatio = monster.maxHP.gt(0)
    ? Math.max(0, Math.min(1, monster.currentHP.div(monster.maxHP).toNumber()))
    : 0;

  const getHpColor = (ratio: number): string => {
    if (ratio <= 0.25) return '#FF2222';
    if (ratio <= 0.5) return '#FF6644';
    if (ratio <= 0.75) return '#FFAA44';
    return '#44FF44';
  };

  const hpColor = getHpColor(hpRatio);
  const hpPercent = Math.round(hpRatio * 100);

  return (
    <View style={[styles.container, isBoss && styles.bossContainer]}>
      {isBoss && <Text style={styles.bossLabel}>👑 BOSS</Text>}
      <Text style={styles.monsterEmoji}>{monster.emoji}</Text>
      <Text style={styles.monsterName}>{monster.nameKo}</Text>
      <View style={styles.hpBarContainer}>
        <View style={styles.hpBarBackground}>
          <View
            style={[
              styles.hpBarFill,
              { width: `${hpPercent}%`, backgroundColor: hpColor },
            ]}
          />
        </View>
        <Text style={styles.hpText}>
          {formatNumber(monster.currentHP)} / {formatNumber(monster.maxHP)}
        </Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    padding: 8,
    borderRadius: 8,
    backgroundColor: 'rgba(255,255,255,0.03)',
    gap: 4,
  },
  bossContainer: {
    borderWidth: 1,
    borderColor: 'rgba(255,215,0,0.5)',
    backgroundColor: 'rgba(255,215,0,0.05)',
  },
  bossLabel: {
    fontSize: 10,
    color: colors.accentGold,
    fontWeight: '700',
    letterSpacing: 2,
  },
  monsterEmoji: {
    fontSize: 40,
    lineHeight: 48,
  },
  monsterName: {
    fontSize: 13,
    color: colors.textPrimary,
    fontWeight: '600',
  },
  hpBarContainer: {
    width: '100%',
    gap: 3,
  },
  hpBarBackground: {
    width: '100%',
    height: 8,
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderRadius: 4,
    overflow: 'hidden',
  },
  hpBarFill: {
    height: '100%',
    borderRadius: 4,
  },
  hpText: {
    fontSize: 9,
    color: colors.textSecondary,
    textAlign: 'center',
  },
});

export default MonsterDisplay;
