import React, { useState } from 'react';
import { useGameStore, checkLimitBreakCondition } from '@numberhero/core';

const LimitBreakButton: React.FC = () => {
  const [flashing, setFlashing] = useState(false);
  const state = useGameStore((s) => s);
  const activateLimitBreak = useGameStore((s) => s.activateLimitBreak);

  const canBreak = checkLimitBreakCondition(state);

  const handleClick = () => {
    if (!canBreak) return;
    activateLimitBreak();
    setFlashing(true);
    setTimeout(() => setFlashing(false), 600);
  };

  return (
    <div style={styles.wrapper}>
      <button
        onClick={handleClick}
        style={{
          ...styles.button,
          ...(canBreak ? styles.buttonActive : styles.buttonInactive),
          ...(flashing ? styles.buttonFlash : {}),
        }}
        disabled={!canBreak}
        aria-label="한계돌파"
      >
        <span style={styles.icon}>💥</span>
        <span style={styles.label}>한계돌파!</span>
      </button>
    </div>
  );
};

const styles: Record<string, React.CSSProperties> = {
  wrapper: {
    padding: '6px 12px',
  },
  button: {
    width: '100%',
    padding: '10px 0',
    borderRadius: 'var(--radius-md)',
    fontWeight: 700,
    fontSize: 'var(--font-size-md)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    transition: 'all 0.2s ease',
    letterSpacing: 1,
  },
  buttonActive: {
    background: 'linear-gradient(135deg, #FF4500, #FF8C00)',
    color: '#FFFFFF',
    boxShadow: '0 0 20px rgba(255, 69, 0, 0.6), 0 0 40px rgba(255, 140, 0, 0.3)',
    animation: 'pulse-orange 1.5s infinite',
    cursor: 'pointer',
  },
  buttonInactive: {
    background: 'rgba(255,255,255,0.06)',
    color: 'rgba(255,255,255,0.3)',
    opacity: 0.4,
    cursor: 'not-allowed',
    boxShadow: 'none',
  },
  buttonFlash: {
    animation: 'flash-white 0.6s ease',
  },
  icon: {
    fontSize: 18,
  },
  label: {
    fontSize: 'var(--font-size-md)',
    fontWeight: 800,
  },
};

export default LimitBreakButton;
