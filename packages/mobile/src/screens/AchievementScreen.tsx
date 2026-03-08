import React, { useState } from 'react';
import { View, Text, FlatList, TouchableOpacity, StyleSheet } from 'react-native';
import { useGameStore, ACHIEVEMENTS } from '@numberhero/core';
import type { Achievement } from '@numberhero/core';
import { colors } from '../styles/colors';

type CategoryFilter = 'all' | 'stage' | 'combat';

const rewardLabel = (a: Achievement): string => {
  if (a.reward.type === 'none') return '';
  const v = a.reward.value ?? 0;
  switch (a.reward.type) {
    case 'gold_multiplier': return `💰 골드 ×${v}`;
    case 'attack_multiplier': return `⚔️ 공격 ×${v}`;
    case 'attack_speed_bonus': return `🌪️ 속도 +${(v * 100).toFixed(0)}%`;
    case 'boss_gold_multiplier': return `👑 보스 골드 ×${v}`;
    case 'breakthrough_bonus': return `💥 한계돌파 +${(v * 100).toFixed(0)}%`;
    default: return '';
  }
};

const AchievementScreen: React.FC = () => {
  const [filter, setFilter] = useState<CategoryFilter>('all');
  const completed = useGameStore((s) => s.achievements.completed);
  const state = useGameStore((s) => s);

  const filtered = filter === 'all'
    ? ACHIEVEMENTS
    : ACHIEVEMENTS.filter((a) => a.category === filter);

  const completedCount = completed.length;
  const totalCount = ACHIEVEMENTS.length;

  const getProgress = (a: Achievement): number => {
    return a.condition(state) ? 1 : 0;
  };

  const renderItem = ({ item: achievement }: { item: Achievement }) => {
    const isDone = completed.includes(achievement.id);
    const progress = getProgress(achievement);
    const reward = rewardLabel(achievement);

    return (
      <View style={[styles.achievementCard, isDone && styles.achievementDone]}>
        <View style={styles.achievementLeft}>
          <Text style={styles.checkmark}>{isDone ? '✅' : '⬜'}</Text>
          <View style={styles.achievementInfo}>
            <Text style={styles.achievementName}>{achievement.nameKo}</Text>
            {reward ? (
              <Text style={styles.rewardText}>{reward}</Text>
            ) : null}
            {!isDone && (
              <View style={styles.progressBar}>
                <View
                  style={[
                    styles.progressFill,
                    { width: `${progress * 100}%` as any },
                  ]}
                />
              </View>
            )}
          </View>
        </View>
        <Text style={styles.categoryBadge}>
          {achievement.category === 'stage' ? '🗺️' : '⚔️'}
        </Text>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>업적</Text>
        <Text style={styles.count}>{completedCount} / {totalCount}</Text>
      </View>

      {/* 카테고리 필터 */}
      <View style={styles.filterRow}>
        {(['all', 'stage', 'combat'] as CategoryFilter[]).map((cat) => (
          <TouchableOpacity
            key={cat}
            style={[styles.filterBtn, filter === cat && styles.filterBtnActive]}
            onPress={() => setFilter(cat)}
          >
            <Text style={[styles.filterBtnText, filter === cat && styles.filterBtnTextActive]}>
              {cat === 'all' ? '전체' : cat === 'stage' ? '스테이지' : '전투'}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* 업적 목록 */}
      <FlatList
        data={filtered}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
    padding: 12,
    gap: 12,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 4,
  },
  title: {
    fontSize: 20,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  count: {
    fontSize: 13,
    color: colors.textSecondary,
    fontWeight: '600',
  },
  filterRow: {
    flexDirection: 'row',
    gap: 8,
  },
  filterBtn: {
    flex: 1,
    paddingVertical: 7,
    borderRadius: 6,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
  },
  filterBtnActive: {
    backgroundColor: 'rgba(255,140,0,0.15)',
    borderColor: 'rgba(255,140,0,0.4)',
  },
  filterBtnText: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.textSecondary,
  },
  filterBtnTextActive: {
    color: colors.accentOrange,
  },
  list: {
    gap: 8,
    paddingBottom: 16,
  },
  achievementCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.card,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 10,
    paddingHorizontal: 12,
  },
  achievementDone: {
    borderColor: 'rgba(0,200,83,0.3)',
    backgroundColor: 'rgba(0,200,83,0.05)',
  },
  achievementLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
  },
  checkmark: {
    fontSize: 18,
    flexShrink: 0,
  },
  achievementInfo: {
    flex: 1,
    gap: 4,
  },
  achievementName: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  rewardText: {
    fontSize: 11,
    color: colors.accentGold,
  },
  progressBar: {
    height: 4,
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderRadius: 2,
    overflow: 'hidden',
    marginTop: 2,
  },
  progressFill: {
    height: '100%',
    backgroundColor: colors.accentOrange,
    borderRadius: 2,
  },
  categoryBadge: {
    fontSize: 16,
    flexShrink: 0,
    marginLeft: 8,
  },
});

export default AchievementScreen;
