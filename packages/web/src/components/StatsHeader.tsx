import React from 'react';
import { useGameStore, formatNumber } from '@numberhero/core';

interface StatsHeaderProps {
  onSettingsClick?: () => void;
}

const StatsHeader: React.FC<StatsHeaderProps> = ({ onSettingsClick }) => {
  const currentStage = useGameStore((s) => s.combat.currentStage);
  const gold = useGameStore((s) => s.gold);

  return (
    <header style={styles.header}>
      <div style={styles.left}>
        <span style={styles.stageLabel}>스테이지</span>
        <span style={styles.stageValue}>{currentStage}</span>
      </div>
      <div style={styles.right}>
        <span style={styles.goldIcon}>💰</span>
        <span style={styles.goldValue}>{formatNumber(gold)}</span>
        <button
          style={styles.settingsBtn}
          onClick={onSettingsClick}
          aria-label="설정"
        >
          ⚙️
        </button>
      </div>
    </header>
  );
};

const styles: Record<string, React.CSSProperties> = {
  header: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '10px 16px',
    background: 'var(--color-card)',
    borderBottom: '1px solid var(--color-border)',
    position: 'sticky',
    top: 0,
    zIndex: 100,
    flexShrink: 0,
  },
  left: {
    display: 'flex',
    alignItems: 'center',
    gap: 6,
  },
  stageLabel: {
    fontSize: 'var(--font-size-sm)',
    color: 'var(--color-text-secondary)',
  },
  stageValue: {
    fontSize: 'var(--font-size-lg)',
    fontWeight: 700,
    color: 'var(--color-accent-orange)',
  },
  right: {
    display: 'flex',
    alignItems: 'center',
    gap: 6,
  },
  goldIcon: {
    fontSize: 16,
  },
  goldValue: {
    fontSize: 'var(--font-size-md)',
    fontWeight: 700,
    color: 'var(--color-gold)',
    minWidth: 80,
    textAlign: 'right',
  },
  settingsBtn: {
    background: 'transparent',
    fontSize: 18,
    padding: '2px 4px',
    borderRadius: 4,
  },
};

export default StatsHeader;
