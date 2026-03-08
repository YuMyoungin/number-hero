import React, { useState } from 'react';
import { useGameStore, ACHIEVEMENTS } from '@numberhero/core';
import type { Achievement } from '@numberhero/core';

type CategoryFilter = 'all' | 'stage' | 'combat';

const AchievementScreen: React.FC = () => {
  const [filter, setFilter] = useState<CategoryFilter>('all');
  const completed = useGameStore((s) => s.achievements.completed);
  const state = useGameStore((s) => s);

  const filtered = filter === 'all'
    ? ACHIEVEMENTS
    : ACHIEVEMENTS.filter((a) => a.category === filter);

  const completedCount = completed.length;
  const totalCount = ACHIEVEMENTS.length;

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

  // 진행도 계산 (단순히 조건 충족 여부 0 또는 1)
  const getProgress = (a: Achievement): number => {
    return a.condition(state) ? 1 : 0;
  };

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <h2 style={styles.title}>업적</h2>
        <span style={styles.count}>{completedCount} / {totalCount}</span>
      </div>

      {/* 카테고리 필터 */}
      <div style={styles.filterRow}>
        {(['all', 'stage', 'combat'] as CategoryFilter[]).map((cat) => (
          <button
            key={cat}
            style={{
              ...styles.filterBtn,
              ...(filter === cat ? styles.filterBtnActive : {}),
            }}
            onClick={() => setFilter(cat)}
          >
            {cat === 'all' ? '전체' : cat === 'stage' ? '스테이지' : '전투'}
          </button>
        ))}
      </div>

      {/* 업적 목록 */}
      <div style={styles.list}>
        {filtered.map((achievement) => {
          const isDone = completed.includes(achievement.id);
          const progress = getProgress(achievement);
          const reward = rewardLabel(achievement);

          return (
            <div
              key={achievement.id}
              style={{
                ...styles.achievementCard,
                ...(isDone ? styles.achievementDone : {}),
              }}
            >
              <div style={styles.achievementLeft}>
                <div style={styles.checkmark}>
                  {isDone ? '✅' : '⬜'}
                </div>
                <div style={styles.achievementInfo}>
                  <div style={styles.achievementName}>{achievement.nameKo}</div>
                  {reward && (
                    <div style={styles.rewardText}>{reward}</div>
                  )}
                  {!isDone && (
                    <div style={styles.progressBar}>
                      <div
                        style={{
                          ...styles.progressFill,
                          width: `${progress * 100}%`,
                        }}
                      />
                    </div>
                  )}
                </div>
              </div>
              <div style={styles.categoryBadge}>
                {achievement.category === 'stage' ? '🗺️' : '⚔️'}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

const styles: Record<string, React.CSSProperties> = {
  container: {
    display: 'flex',
    flexDirection: 'column',
    gap: 12,
    padding: '12px',
    overflowY: 'auto',
  },
  header: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  title: {
    fontSize: 'var(--font-size-lg)',
    fontWeight: 700,
    color: 'var(--color-text-primary)',
  },
  count: {
    fontSize: 'var(--font-size-sm)',
    color: 'var(--color-text-secondary)',
    fontWeight: 600,
  },
  filterRow: {
    display: 'flex',
    gap: 8,
  },
  filterBtn: {
    flex: 1,
    padding: '7px 0',
    borderRadius: 'var(--radius-sm)',
    background: 'var(--color-card)',
    border: '1px solid var(--color-border)',
    color: 'var(--color-text-secondary)',
    fontWeight: 600,
    fontSize: 'var(--font-size-sm)',
    transition: 'all 0.15s ease',
  },
  filterBtnActive: {
    background: 'rgba(255, 140, 0, 0.15)',
    border: '1px solid rgba(255, 140, 0, 0.4)',
    color: 'var(--color-accent-orange)',
  },
  list: {
    display: 'flex',
    flexDirection: 'column',
    gap: 8,
  },
  achievementCard: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    background: 'var(--color-card)',
    borderRadius: 'var(--radius-md)',
    border: '1px solid var(--color-border)',
    padding: '10px 12px',
    transition: 'border-color 0.2s ease',
  },
  achievementDone: {
    border: '1px solid rgba(0, 200, 83, 0.3)',
    background: 'rgba(0, 200, 83, 0.05)',
  },
  achievementLeft: {
    display: 'flex',
    alignItems: 'center',
    gap: 10,
    flex: 1,
  },
  checkmark: {
    fontSize: 18,
    flexShrink: 0,
  },
  achievementInfo: {
    display: 'flex',
    flexDirection: 'column',
    gap: 4,
    flex: 1,
  },
  achievementName: {
    fontSize: 'var(--font-size-sm)',
    fontWeight: 600,
    color: 'var(--color-text-primary)',
  },
  rewardText: {
    fontSize: 'var(--font-size-xs)',
    color: 'var(--color-accent-gold)',
  },
  progressBar: {
    height: 4,
    background: 'rgba(255,255,255,0.1)',
    borderRadius: 2,
    overflow: 'hidden',
    marginTop: 2,
  },
  progressFill: {
    height: '100%',
    background: 'var(--color-accent-orange)',
    borderRadius: 2,
    transition: 'width 0.3s ease',
  },
  categoryBadge: {
    fontSize: 16,
    flexShrink: 0,
    marginLeft: 8,
  },
};

export default AchievementScreen;
