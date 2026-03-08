import React from 'react';
import { useGameStore, formatNumber, getUpgradeCost } from '@numberhero/core';
import type { UpgradeType } from '@numberhero/core';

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
    <div style={styles.row}>
      <div style={styles.info}>
        <div style={styles.titleRow}>
          <span style={styles.icon}>{icon}</span>
          <span style={styles.label}>{label}</span>
          <span style={styles.level}>Lv.{level}</span>
        </div>
        <div style={styles.costRow}>
          <span style={styles.costLabel}>비용: </span>
          <span style={{ ...styles.cost, color: canAfford1 ? 'var(--color-gold)' : 'var(--color-hp-low)' }}>
            {formatNumber(cost1)}
          </span>
        </div>
      </div>
      <div style={styles.buttons}>
        <button
          style={{
            ...styles.btn,
            ...(canAfford1 ? styles.btnActive : styles.btnDisabled),
          }}
          onClick={() => handleBuy(1)}
          aria-label={`${label} +1`}
        >
          +1
        </button>
        <button
          style={{
            ...styles.btn,
            ...(canAfford10 ? styles.btnActive : styles.btnDisabled),
          }}
          onClick={() => handleBuy(10)}
          aria-label={`${label} ×10`}
        >
          ×10
        </button>
        <button
          style={{
            ...styles.btn,
            ...(canAfford100 ? styles.btnActive : styles.btnDisabled),
          }}
          onClick={() => handleBuy(100)}
          aria-label={`${label} ×100`}
        >
          ×100
        </button>
        <button
          style={{
            ...styles.btn,
            ...(canAfford1000 ? styles.btnActive : styles.btnDisabled),
          }}
          onClick={() => handleBuy(1000)}
          aria-label={`${label} ×1000`}
        >
          ×1000
        </button>
      </div>
    </div>
  );
};

const UPGRADES: { type: UpgradeType; label: string; icon: string }[] = [
  { type: 'attackPower', label: '공격력', icon: '⚔️' },
  { type: 'attackSpeed', label: '공격속도', icon: '🌪️' },
  { type: 'goldGain', label: '골드획득', icon: '💰' },
];

const UpgradePanel: React.FC = () => {
  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <span style={styles.headerText}>강화</span>
      </div>
      {UPGRADES.map((u) => (
        <UpgradeRow key={u.type} type={u.type} label={u.label} icon={u.icon} />
      ))}
    </div>
  );
};

const styles: Record<string, React.CSSProperties> = {
  container: {
    background: 'var(--color-card)',
    borderRadius: 'var(--radius-md)',
    border: '1px solid var(--color-border)',
    overflow: 'hidden',
    margin: '0 12px',
  },
  header: {
    padding: '8px 12px',
    borderBottom: '1px solid var(--color-border)',
    background: 'rgba(255,255,255,0.03)',
  },
  headerText: {
    fontSize: 'var(--font-size-sm)',
    color: 'var(--color-text-secondary)',
    fontWeight: 600,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  row: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '8px 12px',
    borderBottom: '1px solid var(--color-border)',
  },
  info: {
    display: 'flex',
    flexDirection: 'column',
    gap: 3,
    flex: 1,
  },
  titleRow: {
    display: 'flex',
    alignItems: 'center',
    gap: 6,
  },
  icon: {
    fontSize: 14,
  },
  label: {
    fontSize: 'var(--font-size-base)',
    fontWeight: 600,
    color: 'var(--color-text-primary)',
  },
  level: {
    fontSize: 'var(--font-size-sm)',
    color: 'var(--color-accent-orange)',
    fontWeight: 700,
  },
  costRow: {
    display: 'flex',
    alignItems: 'center',
    gap: 4,
  },
  costLabel: {
    fontSize: 'var(--font-size-xs)',
    color: 'var(--color-text-secondary)',
  },
  cost: {
    fontSize: 'var(--font-size-sm)',
    fontWeight: 600,
    transition: 'color 0.2s ease',
  },
  buttons: {
    display: 'flex',
    gap: 6,
  },
  btn: {
    padding: '6px 12px',
    borderRadius: 'var(--radius-sm)',
    fontWeight: 700,
    fontSize: 'var(--font-size-sm)',
    minWidth: 40,
    transition: 'transform 0.08s ease, box-shadow 0.1s ease',
  },
  btnActive: {
    background: 'linear-gradient(135deg, var(--color-accent-orange), #FF6B00)',
    color: '#FFFFFF',
    boxShadow: '0 2px 8px rgba(255, 140, 0, 0.3)',
  },
  btnDisabled: {
    background: 'rgba(255,255,255,0.06)',
    color: 'rgba(255,255,255,0.3)',
  },
};

export default UpgradePanel;
