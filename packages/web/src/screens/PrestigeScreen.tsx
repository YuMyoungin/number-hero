import React, { useState } from 'react';
import {
  useGameStore,
  calculatePrestigePoints,
  getOptimalPrestigeMessage,
  PRESTIGE_UPGRADES,
} from '@numberhero/core';

const PrestigeScreen: React.FC = () => {
  const [showConfirm, setShowConfirm] = useState(false);

  const prestigeState = useGameStore((s) => s.prestige);
  const highestStage = useGameStore((s) => s.combat.highestStage);
  const executePrestige = useGameStore((s) => s.executePrestige);
  const buyPrestigeUpgrade = useGameStore((s) => s.buyPrestigeUpgrade);
  const state = useGameStore((s) => s);

  const earnablePoints = calculatePrestigePoints(highestStage);
  const availablePoints = prestigeState.totalPoints - prestigeState.spentPoints;
  const optimalMessage = getOptimalPrestigeMessage(state);

  const handlePrestige = () => {
    executePrestige();
    setShowConfirm(false);
  };

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <h2 style={styles.title}>명성</h2>
      </div>

      {/* 명성 현황 카드 */}
      <div style={styles.prestigeCard}>
        <div style={styles.prestigeRow}>
          <span style={styles.label}>명성 횟수</span>
          <span style={styles.value}>{prestigeState.count}회</span>
        </div>
        <div style={styles.prestigeRow}>
          <span style={styles.label}>보유 포인트</span>
          <span style={{ ...styles.value, color: 'var(--color-accent-gold)' }}>
            {availablePoints} pt
          </span>
        </div>
        <div style={styles.prestigeRow}>
          <span style={styles.label}>총 포인트</span>
          <span style={styles.value}>{prestigeState.totalPoints} pt</span>
        </div>
      </div>

      {/* 지금 명성 시 획득 포인트 */}
      <div style={styles.earnCard}>
        <div style={styles.earnTitle}>지금 명성하면</div>
        <div style={styles.earnPoints}>+{earnablePoints} pt</div>
        {optimalMessage && (
          <div style={styles.optimalMsg}>{optimalMessage}</div>
        )}
        {!optimalMessage && earnablePoints > 0 && (
          <div style={styles.optimalMsgGood}>최적 명성 시점입니다!</div>
        )}
      </div>

      {/* 명성 버튼 */}
      <button
        style={{
          ...styles.prestigeBtn,
          ...(earnablePoints > 0 ? {} : styles.prestigeBtnDisabled),
        }}
        onClick={() => earnablePoints > 0 && setShowConfirm(true)}
        disabled={earnablePoints === 0}
      >
        👑 명성 실행
      </button>

      {/* 명성 상점 */}
      <div style={styles.shopSection}>
        <div style={styles.shopTitle}>명성 상점</div>
        <div style={styles.shopList}>
          {PRESTIGE_UPGRADES.map((upgrade) => {
            const currentLevel = prestigeState.upgrades[upgrade.id] ?? 0;
            const cost = upgrade.cost(currentLevel);
            const isMaxLevel = currentLevel >= upgrade.maxLevel;
            const canAfford = availablePoints >= cost && !isMaxLevel;

            return (
              <div key={upgrade.id} style={styles.shopItem}>
                <div style={styles.shopItemInfo}>
                  <div style={styles.shopItemName}>{upgrade.nameKo}</div>
                  <div style={styles.shopItemLevel}>
                    Lv. {currentLevel} / {upgrade.maxLevel}
                  </div>
                </div>
                <button
                  style={{
                    ...styles.buyBtn,
                    ...(canAfford ? styles.buyBtnActive : styles.buyBtnDisabled),
                  }}
                  onClick={() => {
                    if (canAfford) buyPrestigeUpgrade(upgrade.id);
                  }}
                  disabled={!canAfford}
                >
                  {isMaxLevel ? 'MAX' : `${cost} pt`}
                </button>
              </div>
            );
          })}
        </div>
      </div>

      {/* 확인 다이얼로그 */}
      {showConfirm && (
        <div style={styles.overlay} onClick={() => setShowConfirm(false)}>
          <div style={styles.dialog} onClick={(e) => e.stopPropagation()}>
            <div style={styles.dialogIcon}>👑</div>
            <h3 style={styles.dialogTitle}>명성 실행</h3>
            <p style={styles.dialogDesc}>
              모든 강화, 골드, 스테이지가 초기화됩니다.<br />
              <span style={styles.dialogPoints}>+{earnablePoints} 포인트</span>를 획득합니다.
            </p>
            <div style={styles.dialogButtons}>
              <button
                style={{ ...styles.dialogBtn, ...styles.dialogCancelBtn }}
                onClick={() => setShowConfirm(false)}
              >
                취소
              </button>
              <button
                style={{ ...styles.dialogBtn, ...styles.dialogConfirmBtn }}
                onClick={handlePrestige}
              >
                명성 실행
              </button>
            </div>
          </div>
        </div>
      )}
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
  prestigeCard: {
    background: 'var(--color-card)',
    borderRadius: 'var(--radius-md)',
    border: '1px solid var(--color-border)',
    padding: '12px',
    display: 'flex',
    flexDirection: 'column',
    gap: 8,
  },
  prestigeRow: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  label: {
    fontSize: 'var(--font-size-sm)',
    color: 'var(--color-text-secondary)',
  },
  value: {
    fontSize: 'var(--font-size-base)',
    fontWeight: 700,
    color: 'var(--color-text-primary)',
  },
  earnCard: {
    background: 'rgba(255, 215, 0, 0.05)',
    borderRadius: 'var(--radius-md)',
    border: '1px solid rgba(255, 215, 0, 0.25)',
    padding: '16px',
    textAlign: 'center',
  },
  earnTitle: {
    fontSize: 'var(--font-size-sm)',
    color: 'var(--color-text-secondary)',
    marginBottom: 8,
  },
  earnPoints: {
    fontSize: 'var(--font-size-2xl)',
    fontWeight: 800,
    color: 'var(--color-accent-gold)',
    marginBottom: 8,
  },
  optimalMsg: {
    fontSize: 'var(--font-size-xs)',
    color: 'var(--color-text-secondary)',
    lineHeight: 1.5,
  },
  optimalMsgGood: {
    fontSize: 'var(--font-size-sm)',
    color: 'var(--color-success)',
    fontWeight: 600,
  },
  prestigeBtn: {
    width: '100%',
    padding: '14px 0',
    borderRadius: 'var(--radius-md)',
    background: 'linear-gradient(135deg, #7B1FA2, #9C27B0)',
    color: '#FFFFFF',
    fontWeight: 700,
    fontSize: 'var(--font-size-md)',
    boxShadow: '0 4px 16px rgba(123, 31, 162, 0.4)',
    letterSpacing: 1,
  },
  prestigeBtnDisabled: {
    background: 'rgba(255,255,255,0.06)',
    color: 'rgba(255,255,255,0.3)',
    boxShadow: 'none',
  },
  shopSection: {
    display: 'flex',
    flexDirection: 'column',
    gap: 8,
  },
  shopTitle: {
    fontSize: 'var(--font-size-base)',
    fontWeight: 700,
    color: 'var(--color-text-primary)',
    padding: '4px 0',
  },
  shopList: {
    display: 'flex',
    flexDirection: 'column',
    gap: 6,
  },
  shopItem: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    background: 'var(--color-card)',
    borderRadius: 'var(--radius-md)',
    border: '1px solid var(--color-border)',
    padding: '10px 12px',
  },
  shopItemInfo: {
    display: 'flex',
    flexDirection: 'column',
    gap: 3,
    flex: 1,
  },
  shopItemName: {
    fontSize: 'var(--font-size-sm)',
    fontWeight: 600,
    color: 'var(--color-text-primary)',
  },
  shopItemLevel: {
    fontSize: 'var(--font-size-xs)',
    color: 'var(--color-text-secondary)',
  },
  buyBtn: {
    padding: '6px 12px',
    borderRadius: 'var(--radius-sm)',
    fontWeight: 700,
    fontSize: 'var(--font-size-sm)',
    flexShrink: 0,
  },
  buyBtnActive: {
    background: 'linear-gradient(135deg, #7B1FA2, #9C27B0)',
    color: '#FFFFFF',
    boxShadow: '0 2px 8px rgba(123, 31, 162, 0.4)',
  },
  buyBtnDisabled: {
    background: 'rgba(255,255,255,0.06)',
    color: 'rgba(255,255,255,0.3)',
  },
  overlay: {
    position: 'fixed',
    inset: 0,
    background: 'rgba(0, 0, 0, 0.75)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1000,
    padding: 20,
  },
  dialog: {
    background: 'var(--color-card)',
    borderRadius: 'var(--radius-lg)',
    border: '1px solid rgba(123, 31, 162, 0.4)',
    boxShadow: '0 8px 32px rgba(0,0,0,0.6)',
    padding: '28px 24px',
    textAlign: 'center',
    maxWidth: 300,
    width: '100%',
    animation: 'bounceIn 0.25s ease',
  },
  dialogIcon: {
    fontSize: 40,
    marginBottom: 12,
  },
  dialogTitle: {
    fontSize: 'var(--font-size-lg)',
    fontWeight: 700,
    color: 'var(--color-text-primary)',
    marginBottom: 12,
  },
  dialogDesc: {
    fontSize: 'var(--font-size-sm)',
    color: 'var(--color-text-secondary)',
    lineHeight: 1.6,
    marginBottom: 20,
  },
  dialogPoints: {
    color: 'var(--color-accent-gold)',
    fontWeight: 700,
  },
  dialogButtons: {
    display: 'flex',
    gap: 10,
  },
  dialogBtn: {
    flex: 1,
    padding: '10px 0',
    borderRadius: 'var(--radius-md)',
    fontWeight: 700,
    fontSize: 'var(--font-size-sm)',
  },
  dialogCancelBtn: {
    background: 'rgba(255,255,255,0.08)',
    color: 'var(--color-text-secondary)',
    border: '1px solid var(--color-border)',
  },
  dialogConfirmBtn: {
    background: 'linear-gradient(135deg, #7B1FA2, #9C27B0)',
    color: '#FFFFFF',
    boxShadow: '0 4px 12px rgba(123, 31, 162, 0.4)',
  },
};

export default PrestigeScreen;
