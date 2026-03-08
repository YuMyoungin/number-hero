import React from 'react';
import { View, Text, ScrollView, StyleSheet } from 'react-native';
import { useGameStore, formatNumber, calculateTotalDPS, getActiveHeroData } from '@numberhero/core';
import { colors } from '../styles/colors';
import StatsHeader from '../components/StatsHeader';
import MonsterDisplay from '../components/MonsterDisplay';
import LimitBreakButton from '../components/LimitBreakButton';
import UpgradePanel from '../components/UpgradePanel';
import SkillBar from '../components/SkillBar';

const BattleScreen: React.FC = () => {
  const state = useGameStore((s) => s);
  const activeHeroId = useGameStore((s) => s.heroes.activeId);
  const hero = getActiveHeroData(activeHeroId);
  const dps = calculateTotalDPS(state);

  return (
    <View style={styles.container}>
      <StatsHeader />
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* 전투 영역 */}
        <View style={styles.combatArea}>
          {/* 용사 + VS + 몬스터 */}
          <View style={styles.combatRow}>
            {/* 용사 */}
            <View style={styles.heroSide}>
              <Text style={styles.heroEmoji}>{hero.emojiIcon}</Text>
              <Text style={styles.heroName}>{hero.nameKo}</Text>
            </View>

            {/* VS */}
            <Text style={styles.vs}>VS</Text>

            {/* 몬스터 */}
            <MonsterDisplay />
          </View>

          {/* DPS 표시 */}
          <View style={styles.dpsRow}>
            <Text style={styles.dpsLabel}>DPS</Text>
            <Text style={styles.dpsValue}>{formatNumber(dps)}</Text>
          </View>
        </View>

        {/* 한계돌파 버튼 */}
        <LimitBreakButton />

        {/* 강화 패널 */}
        <UpgradePanel />

        {/* 스킬 바 */}
        <SkillBar />
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    gap: 8,
    paddingBottom: 16,
  },
  combatArea: {
    position: 'relative',
    backgroundColor: colors.card,
    marginHorizontal: 12,
    marginTop: 8,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 12,
    minHeight: 140,
    overflow: 'hidden',
  },
  combatRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 10,
  },
  heroSide: {
    flex: 1,
    alignItems: 'center',
    gap: 4,
    paddingVertical: 8,
    paddingHorizontal: 4,
    backgroundColor: 'rgba(255,255,255,0.03)',
    borderRadius: 8,
  },
  heroEmoji: {
    fontSize: 40,
    lineHeight: 48,
  },
  heroName: {
    fontSize: 11,
    color: colors.textSecondary,
    fontWeight: '600',
    textAlign: 'center',
  },
  vs: {
    fontSize: 18,
    fontWeight: '900',
    color: 'rgba(255,255,255,0.3)',
    flexShrink: 0,
  },
  dpsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingTop: 6,
    paddingBottom: 2,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  dpsLabel: {
    fontSize: 11,
    color: colors.textSecondary,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  dpsValue: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.accentOrange,
  },
});

export default BattleScreen;
