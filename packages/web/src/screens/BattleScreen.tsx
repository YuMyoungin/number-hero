import React from 'react';
import { useGameStore, formatNumber, calculateTotalDPS, getActiveHeroData } from '@numberhero/core';
import MonsterDisplay from '../components/MonsterDisplay';
import LimitBreakButton from '../components/LimitBreakButton';
import UpgradePanel from '../components/UpgradePanel';
import SkillBar from '../components/SkillBar';
import DamageFloat from '../components/DamageFloat';

const BattleScreen: React.FC = () => {
  const state = useGameStore((s) => s);
  const activeHeroId = useGameStore((s) => s.heroes.activeId);
  const hero = getActiveHeroData(activeHeroId);
  const dps = calculateTotalDPS(state);

  return (
    <div style={styles.container}>
      {/* 전투 영역 */}
      <div style={styles.combatArea}>
        {/* 데미지 플로팅 */}
        <DamageFloat />

        {/* 용사 + VS + 몬스터 */}
        <div style={styles.combatRow}>
          {/* 용사 */}
          <div style={styles.heroSide}>
            <div style={styles.heroEmoji}>{hero.emojiIcon}</div>
            <div style={styles.heroName}>{hero.nameKo}</div>
          </div>

          {/* VS */}
          <div style={styles.vs}>VS</div>

          {/* 몬스터 */}
          <MonsterDisplay />
        </div>

        {/* DPS 표시 */}
        <div style={styles.dpsRow}>
          <span style={styles.dpsLabel}>DPS</span>
          <span style={styles.dpsValue}>{formatNumber(dps)}</span>
        </div>
      </div>

      {/* 한계돌파 버튼 */}
      <LimitBreakButton />

      {/* 강화 패널 */}
      <UpgradePanel />

      {/* 스킬 바 */}
      <SkillBar />
    </div>
  );
};

const styles: Record<string, React.CSSProperties> = {
  container: {
    display: 'flex',
    flexDirection: 'column',
    gap: 8,
    paddingBottom: 8,
  },
  combatArea: {
    position: 'relative',
    background: 'var(--color-card)',
    margin: '0 12px',
    borderRadius: 'var(--radius-md)',
    border: '1px solid var(--color-border)',
    padding: '12px',
    minHeight: 140,
    overflow: 'hidden',
  },
  combatRow: {
    display: 'flex',
    alignItems: 'center',
    gap: 8,
    marginBottom: 10,
  },
  heroSide: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: 4,
    flex: 1,
    padding: '8px 4px',
    background: 'rgba(255,255,255,0.03)',
    borderRadius: 'var(--radius-md)',
  },
  heroEmoji: {
    fontSize: 40,
    lineHeight: 1,
    filter: 'drop-shadow(0 2px 4px rgba(0,0,0,0.5))',
  },
  heroName: {
    fontSize: 'var(--font-size-xs)',
    color: 'var(--color-text-secondary)',
    fontWeight: 600,
    textAlign: 'center',
  },
  vs: {
    fontSize: 'var(--font-size-lg)',
    fontWeight: 900,
    color: 'rgba(255,255,255,0.3)',
    flexShrink: 0,
  },
  dpsRow: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    padding: '6px 0 2px',
    borderTop: '1px solid var(--color-border)',
  },
  dpsLabel: {
    fontSize: 'var(--font-size-xs)',
    color: 'var(--color-text-secondary)',
    fontWeight: 600,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  dpsValue: {
    fontSize: 'var(--font-size-md)',
    fontWeight: 700,
    color: 'var(--color-accent-orange)',
  },
};

export default BattleScreen;
