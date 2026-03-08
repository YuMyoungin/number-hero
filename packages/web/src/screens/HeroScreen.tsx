import React from 'react';
import { useGameStore, HERO_DATA, getTotalPassiveBonus } from '@numberhero/core';

const HeroScreen: React.FC = () => {
  const unlockedIds = useGameStore((s) => s.heroes.unlockedIds);
  const activeId = useGameStore((s) => s.heroes.activeId);
  const highestStage = useGameStore((s) => s.combat.highestStage);
  const selectHero = useGameStore((s) => s.selectHero);

  const passiveBonus = getTotalPassiveBonus(unlockedIds);

  const unlockStageMap: Record<string, number> = {
    start: 0,
    stage_20: 20,
    stage_50: 50,
    stage_100: 100,
  };

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <h2 style={styles.title}>용사</h2>
      </div>

      {/* 패시브 누적 보너스 */}
      <div style={styles.passiveCard}>
        <div style={styles.passiveTitle}>패시브 누적 보너스</div>
        <div style={styles.passiveRow}>
          <span style={styles.passiveLabel}>⚔️ 공격력 보너스</span>
          <span style={styles.passiveValue}>+{(passiveBonus.attackPowerBonus * 100).toFixed(0)}%</span>
        </div>
        <div style={styles.passiveRow}>
          <span style={styles.passiveLabel}>🌪️ 공격속도 보너스</span>
          <span style={styles.passiveValue}>+{(passiveBonus.attackSpeedBonus * 100).toFixed(0)}%</span>
        </div>
        <div style={styles.passiveRow}>
          <span style={styles.passiveLabel}>💰 골드 보너스</span>
          <span style={styles.passiveValue}>+{(passiveBonus.goldBonus * 100).toFixed(0)}%</span>
        </div>
      </div>

      {/* 용사 목록 */}
      <div style={styles.heroList}>
        {HERO_DATA.map((hero) => {
          const isUnlocked = unlockedIds.includes(hero.id);
          const isActive = activeId === hero.id;
          const requiredStage = unlockStageMap[hero.unlockCondition] ?? 0;
          const canUnlock = highestStage >= requiredStage;

          return (
            <div
              key={hero.id}
              style={{
                ...styles.heroCard,
                ...(isActive ? styles.heroCardActive : {}),
                ...(!isUnlocked ? styles.heroCardLocked : {}),
              }}
            >
              <div style={styles.heroEmoji}>{isUnlocked ? hero.emojiIcon : '🔒'}</div>
              <div style={styles.heroInfo}>
                <div style={styles.heroName}>
                  {isUnlocked ? hero.nameKo : `???`}
                </div>
                {isUnlocked ? (
                  <>
                    <div style={styles.heroStat}>
                      공격력 ×{hero.baseAttackPower} | 속도 ×{hero.baseAttackSpeed}
                    </div>
                    {hero.passiveBonus.type !== 'none' && hero.passiveBonus.value !== undefined && (
                      <div style={styles.heroPassive}>
                        패시브: {hero.passiveBonus.type === 'attack_speed' ? '공격속도'
                          : hero.passiveBonus.type === 'gold' ? '골드'
                          : '공격력'} +{(hero.passiveBonus.value * 100).toFixed(0)}%
                      </div>
                    )}
                  </>
                ) : (
                  <div style={styles.unlockCondition}>
                    스테이지 {requiredStage} 달성 시 해금
                    {canUnlock && <span style={styles.unlockReady}> (해금 가능!)</span>}
                  </div>
                )}
              </div>
              {isUnlocked && !isActive && (
                <button
                  style={styles.selectBtn}
                  onClick={() => selectHero(hero.id)}
                >
                  선택
                </button>
              )}
              {isActive && (
                <div style={styles.activeLabel}>활성</div>
              )}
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
    padding: '4px 0',
  },
  title: {
    fontSize: 'var(--font-size-lg)',
    fontWeight: 700,
    color: 'var(--color-text-primary)',
  },
  passiveCard: {
    background: 'var(--color-card)',
    borderRadius: 'var(--radius-md)',
    border: '1px solid rgba(255, 215, 0, 0.2)',
    padding: '12px',
    display: 'flex',
    flexDirection: 'column',
    gap: 6,
  },
  passiveTitle: {
    fontSize: 'var(--font-size-sm)',
    color: 'var(--color-accent-gold)',
    fontWeight: 700,
    marginBottom: 4,
  },
  passiveRow: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  passiveLabel: {
    fontSize: 'var(--font-size-sm)',
    color: 'var(--color-text-secondary)',
  },
  passiveValue: {
    fontSize: 'var(--font-size-sm)',
    fontWeight: 700,
    color: 'var(--color-success)',
  },
  heroList: {
    display: 'flex',
    flexDirection: 'column',
    gap: 8,
  },
  heroCard: {
    display: 'flex',
    alignItems: 'center',
    gap: 12,
    background: 'var(--color-card)',
    borderRadius: 'var(--radius-md)',
    border: '1px solid var(--color-border)',
    padding: '12px',
    transition: 'border-color 0.2s ease',
  },
  heroCardActive: {
    border: '1px solid rgba(255, 140, 0, 0.6)',
    boxShadow: '0 0 12px rgba(255, 140, 0, 0.15)',
  },
  heroCardLocked: {
    opacity: 0.5,
  },
  heroEmoji: {
    fontSize: 36,
    flexShrink: 0,
  },
  heroInfo: {
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
    gap: 4,
  },
  heroName: {
    fontSize: 'var(--font-size-base)',
    fontWeight: 700,
    color: 'var(--color-text-primary)',
  },
  heroStat: {
    fontSize: 'var(--font-size-xs)',
    color: 'var(--color-text-secondary)',
  },
  heroPassive: {
    fontSize: 'var(--font-size-xs)',
    color: 'var(--color-success)',
  },
  unlockCondition: {
    fontSize: 'var(--font-size-xs)',
    color: 'var(--color-text-secondary)',
  },
  unlockReady: {
    color: 'var(--color-accent-orange)',
    fontWeight: 700,
  },
  selectBtn: {
    padding: '6px 14px',
    borderRadius: 'var(--radius-sm)',
    background: 'linear-gradient(135deg, var(--color-accent-orange), #FF6B00)',
    color: '#FFFFFF',
    fontWeight: 700,
    fontSize: 'var(--font-size-sm)',
    flexShrink: 0,
  },
  activeLabel: {
    padding: '6px 10px',
    borderRadius: 'var(--radius-sm)',
    background: 'rgba(0, 200, 83, 0.15)',
    color: 'var(--color-success)',
    fontWeight: 700,
    fontSize: 'var(--font-size-sm)',
    border: '1px solid rgba(0, 200, 83, 0.3)',
    flexShrink: 0,
  },
};

export default HeroScreen;
