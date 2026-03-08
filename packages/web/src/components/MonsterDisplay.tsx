import React from 'react';
import { useGameStore, formatNumber } from '@numberhero/core';

const MonsterDisplay: React.FC = () => {
  const monster = useGameStore((s) => s.combat.currentMonster);
  const isBoss = useGameStore((s) => s.combat.isBossFight);

  const hpRatio = monster.maxHP.gt(0)
    ? Math.max(0, Math.min(1, monster.currentHP.div(monster.maxHP).toNumber()))
    : 0;

  // HP 비율에 따라 색상 보간 (50% 이하: 빨간색으로)
  const getHpColor = (ratio: number): string => {
    if (ratio <= 0.25) return '#FF2222';
    if (ratio <= 0.5) return '#FF6644';
    if (ratio <= 0.75) return '#FFAA44';
    return '#44FF44';
  };

  const hpColor = getHpColor(hpRatio);
  const hpPercent = Math.round(hpRatio * 100);

  return (
    <div style={{ ...styles.container, ...(isBoss ? styles.bossContainer : {}) }}>
      {isBoss && <div style={styles.bossLabel}>👑 BOSS</div>}
      <div style={styles.monsterEmoji}>{monster.emoji}</div>
      <div style={styles.monsterName}>{monster.nameKo}</div>
      <div style={styles.hpBarContainer}>
        <div style={styles.hpBarBackground}>
          <div
            style={{
              ...styles.hpBarFill,
              width: `${hpPercent}%`,
              backgroundColor: hpColor,
              transition: 'width 0.3s ease, background-color 0.3s ease',
            }}
          />
        </div>
        <div style={styles.hpText}>
          {formatNumber(monster.currentHP)} / {formatNumber(monster.maxHP)}
        </div>
      </div>
    </div>
  );
};

const styles: Record<string, React.CSSProperties> = {
  container: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: 6,
    flex: 1,
    padding: '8px 12px',
    borderRadius: 'var(--radius-md)',
    background: 'rgba(255,255,255,0.03)',
  },
  bossContainer: {
    border: '1px solid rgba(255, 215, 0, 0.5)',
    boxShadow: '0 0 16px rgba(255, 215, 0, 0.2)',
    background: 'rgba(255, 215, 0, 0.05)',
  },
  bossLabel: {
    fontSize: 10,
    color: 'var(--color-accent-gold)',
    fontWeight: 700,
    letterSpacing: 2,
  },
  monsterEmoji: {
    fontSize: 40,
    lineHeight: 1,
    filter: 'drop-shadow(0 2px 4px rgba(0,0,0,0.5))',
  },
  monsterName: {
    fontSize: 'var(--font-size-sm)',
    color: 'var(--color-text-primary)',
    fontWeight: 600,
  },
  hpBarContainer: {
    width: '100%',
    display: 'flex',
    flexDirection: 'column',
    gap: 3,
  },
  hpBarBackground: {
    width: '100%',
    height: 8,
    background: 'rgba(255,255,255,0.1)',
    borderRadius: 4,
    overflow: 'hidden',
  },
  hpBarFill: {
    height: '100%',
    borderRadius: 4,
    boxShadow: '0 0 6px currentColor',
  },
  hpText: {
    fontSize: 9,
    color: 'var(--color-text-secondary)',
    textAlign: 'center',
  },
};

export default MonsterDisplay;
