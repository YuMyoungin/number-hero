import React from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet } from 'react-native';
import { useGameStore, HERO_DATA, getTotalPassiveBonus } from '@numberhero/core';
import { colors } from '../styles/colors';

const unlockStageMap: Record<string, number> = {
  start: 0,
  stage_20: 20,
  stage_50: 50,
  stage_100: 100,
};

const HeroScreen: React.FC = () => {
  const unlockedIds = useGameStore((s) => s.heroes.unlockedIds);
  const activeId = useGameStore((s) => s.heroes.activeId);
  const highestStage = useGameStore((s) => s.combat.highestStage);
  const selectHero = useGameStore((s) => s.selectHero);

  const passiveBonus = getTotalPassiveBonus(unlockedIds);

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.contentContainer}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.header}>
        <Text style={styles.title}>용사</Text>
      </View>

      {/* 패시브 누적 보너스 */}
      <View style={styles.passiveCard}>
        <Text style={styles.passiveTitle}>패시브 누적 보너스</Text>
        <View style={styles.passiveRow}>
          <Text style={styles.passiveLabel}>⚔️ 공격력 보너스</Text>
          <Text style={styles.passiveValue}>+{(passiveBonus.attackPowerBonus * 100).toFixed(0)}%</Text>
        </View>
        <View style={styles.passiveRow}>
          <Text style={styles.passiveLabel}>🌪️ 공격속도 보너스</Text>
          <Text style={styles.passiveValue}>+{(passiveBonus.attackSpeedBonus * 100).toFixed(0)}%</Text>
        </View>
        <View style={styles.passiveRow}>
          <Text style={styles.passiveLabel}>💰 골드 보너스</Text>
          <Text style={styles.passiveValue}>+{(passiveBonus.goldBonus * 100).toFixed(0)}%</Text>
        </View>
      </View>

      {/* 용사 목록 */}
      <View style={styles.heroList}>
        {HERO_DATA.map((hero) => {
          const isUnlocked = unlockedIds.includes(hero.id);
          const isActive = activeId === hero.id;
          const requiredStage = unlockStageMap[hero.unlockCondition] ?? 0;
          const canUnlock = highestStage >= requiredStage;

          return (
            <View
              key={hero.id}
              style={[
                styles.heroCard,
                isActive && styles.heroCardActive,
                !isUnlocked && styles.heroCardLocked,
              ]}
            >
              <Text style={styles.heroEmoji}>{isUnlocked ? hero.emojiIcon : '🔒'}</Text>
              <View style={styles.heroInfo}>
                <Text style={styles.heroName}>
                  {isUnlocked ? hero.nameKo : '???'}
                </Text>
                {isUnlocked ? (
                  <>
                    <Text style={styles.heroStat}>
                      공격력 ×{hero.baseAttackPower} | 속도 ×{hero.baseAttackSpeed}
                    </Text>
                    {hero.passiveBonus.type !== 'none' && hero.passiveBonus.value !== undefined && (
                      <Text style={styles.heroPassive}>
                        패시브: {hero.passiveBonus.type === 'attack_speed'
                          ? '공격속도'
                          : hero.passiveBonus.type === 'gold'
                          ? '골드'
                          : '공격력'} +{(hero.passiveBonus.value * 100).toFixed(0)}%
                      </Text>
                    )}
                  </>
                ) : (
                  <Text style={styles.unlockCondition}>
                    스테이지 {requiredStage} 달성 시 해금
                    {canUnlock && (
                      <Text style={styles.unlockReady}> (해금 가능!)</Text>
                    )}
                  </Text>
                )}
              </View>
              {isUnlocked && !isActive && (
                <TouchableOpacity
                  style={styles.selectBtn}
                  onPress={() => selectHero(hero.id)}
                >
                  <Text style={styles.selectBtnText}>선택</Text>
                </TouchableOpacity>
              )}
              {isActive && (
                <View style={styles.activeLabel}>
                  <Text style={styles.activeLabelText}>활성</Text>
                </View>
              )}
            </View>
          );
        })}
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  contentContainer: {
    gap: 12,
    padding: 12,
    paddingBottom: 24,
  },
  header: {
    paddingVertical: 4,
  },
  title: {
    fontSize: 20,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  passiveCard: {
    backgroundColor: colors.card,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: 'rgba(255,215,0,0.2)',
    padding: 12,
    gap: 6,
  },
  passiveTitle: {
    fontSize: 13,
    color: colors.accentGold,
    fontWeight: '700',
    marginBottom: 4,
  },
  passiveRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  passiveLabel: {
    fontSize: 13,
    color: colors.textSecondary,
  },
  passiveValue: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.success,
  },
  heroList: {
    gap: 8,
  },
  heroCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: colors.card,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 12,
  },
  heroCardActive: {
    borderColor: 'rgba(255,140,0,0.6)',
  },
  heroCardLocked: {
    opacity: 0.5,
  },
  heroEmoji: {
    fontSize: 36,
    lineHeight: 44,
    flexShrink: 0,
  },
  heroInfo: {
    flex: 1,
    gap: 4,
  },
  heroName: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  heroStat: {
    fontSize: 11,
    color: colors.textSecondary,
  },
  heroPassive: {
    fontSize: 11,
    color: colors.success,
  },
  unlockCondition: {
    fontSize: 11,
    color: colors.textSecondary,
  },
  unlockReady: {
    color: colors.accentOrange,
    fontWeight: '700',
  },
  selectBtn: {
    paddingVertical: 6,
    paddingHorizontal: 14,
    borderRadius: 6,
    backgroundColor: colors.accentOrange,
    flexShrink: 0,
  },
  selectBtnText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  activeLabel: {
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 6,
    backgroundColor: 'rgba(0,200,83,0.15)',
    borderWidth: 1,
    borderColor: 'rgba(0,200,83,0.3)',
    flexShrink: 0,
  },
  activeLabelText: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.success,
  },
});

export default HeroScreen;
