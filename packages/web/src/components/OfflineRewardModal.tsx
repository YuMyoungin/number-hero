import React from 'react';
import { formatNumber } from '@numberhero/core';
import Decimal from 'break_infinity.js';

interface OfflineRewardModalProps {
  goldAmount: string;
  elapsedSeconds: number;
  onClose: () => void;
}

const OfflineRewardModal: React.FC<OfflineRewardModalProps> = ({
  goldAmount,
  elapsedSeconds,
  onClose,
}) => {
  const hours = Math.floor(elapsedSeconds / 3600);
  const minutes = Math.floor((elapsedSeconds % 3600) / 60);
  const seconds = elapsedSeconds % 60;

  const timeStr = hours > 0
    ? `${hours}시간 ${minutes}분`
    : minutes > 0
      ? `${minutes}분 ${seconds}초`
      : `${seconds}초`;

  const goldDecimal = new Decimal(goldAmount);

  return (
    <div style={styles.overlay} onClick={onClose}>
      <div style={styles.modal} onClick={(e) => e.stopPropagation()}>
        <div style={styles.icon}>⏰</div>
        <h2 style={styles.title}>오프라인 보상</h2>
        <p style={styles.message}>
          <span style={styles.time}>{timeStr}</span> 동안
        </p>
        <div style={styles.rewardBox}>
          <span style={styles.goldIcon}>💰</span>
          <span style={styles.goldAmount}>{formatNumber(goldDecimal)}</span>
          <span style={styles.goldLabel}> 골드 획득!</span>
        </div>
        <button style={styles.closeBtn} onClick={onClose}>
          확인
        </button>
      </div>
    </div>
  );
};

const styles: Record<string, React.CSSProperties> = {
  overlay: {
    position: 'fixed',
    inset: 0,
    background: 'rgba(0, 0, 0, 0.7)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1000,
    padding: 20,
  },
  modal: {
    background: 'var(--color-card)',
    borderRadius: 'var(--radius-lg)',
    border: '1px solid rgba(255, 215, 0, 0.3)',
    boxShadow: '0 8px 32px rgba(0,0,0,0.6), 0 0 40px rgba(255,215,0,0.1)',
    padding: '32px 24px',
    textAlign: 'center',
    maxWidth: 320,
    width: '100%',
    animation: 'bounceIn 0.3s ease',
  },
  icon: {
    fontSize: 48,
    marginBottom: 12,
  },
  title: {
    fontSize: 'var(--font-size-lg)',
    fontWeight: 700,
    color: 'var(--color-text-primary)',
    marginBottom: 12,
  },
  message: {
    fontSize: 'var(--font-size-base)',
    color: 'var(--color-text-secondary)',
    marginBottom: 16,
  },
  time: {
    color: 'var(--color-accent-orange)',
    fontWeight: 700,
  },
  rewardBox: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    background: 'rgba(255, 215, 0, 0.1)',
    border: '1px solid rgba(255, 215, 0, 0.3)',
    borderRadius: 'var(--radius-md)',
    padding: '12px 20px',
    marginBottom: 24,
  },
  goldIcon: {
    fontSize: 20,
  },
  goldAmount: {
    fontSize: 'var(--font-size-xl)',
    fontWeight: 800,
    color: 'var(--color-gold)',
  },
  goldLabel: {
    fontSize: 'var(--font-size-base)',
    color: 'var(--color-text-secondary)',
  },
  closeBtn: {
    width: '100%',
    padding: '12px 0',
    borderRadius: 'var(--radius-md)',
    background: 'linear-gradient(135deg, var(--color-accent-orange), #FF6B00)',
    color: '#FFFFFF',
    fontWeight: 700,
    fontSize: 'var(--font-size-md)',
    boxShadow: '0 4px 12px rgba(255, 140, 0, 0.4)',
  },
};

export default OfflineRewardModal;
