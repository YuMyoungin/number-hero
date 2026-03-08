import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useGameStore, formatNumber } from '@numberhero/core';
import { colors } from '../styles/colors';

const StatsHeader: React.FC = () => {
  const gold = useGameStore((s) => s.gold);
  const currentStage = useGameStore((s) => s.combat.currentStage);
  const highestStage = useGameStore((s) => s.combat.highestStage);

  return (
    <View style={styles.container}>
      <View style={styles.statItem}>
        <Text style={styles.statLabel}>스테이지</Text>
        <Text style={styles.statValue}>{currentStage}</Text>
        {highestStage > currentStage && (
          <Text style={styles.statSub}>최고 {highestStage}</Text>
        )}
      </View>
      <View style={styles.divider} />
      <View style={styles.statItem}>
        <Text style={styles.statLabel}>💰 골드</Text>
        <Text style={[styles.statValue, { color: colors.accentGold }]}>
          {formatNumber(gold)}
        </Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    backgroundColor: colors.card,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    paddingHorizontal: 16,
    paddingVertical: 10,
    alignItems: 'center',
    justifyContent: 'space-around',
  },
  statItem: {
    alignItems: 'center',
    flex: 1,
  },
  statLabel: {
    fontSize: 11,
    color: colors.textSecondary,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: 2,
  },
  statValue: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  statSub: {
    fontSize: 10,
    color: colors.textSecondary,
    marginTop: 1,
  },
  divider: {
    width: 1,
    height: 36,
    backgroundColor: colors.border,
    marginHorizontal: 8,
  },
});

export default StatsHeader;
