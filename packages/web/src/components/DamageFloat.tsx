import React, { useEffect, useRef, useState } from 'react';
import { useGameStore, formatNumber, calculateTotalDPS } from '@numberhero/core';
import Decimal from 'break_infinity.js';

interface FloatingDamage {
  id: number;
  value: Decimal;
  x: number;
}

const MAX_FLOATS = 5;
const MIN_INTERVAL_MS = 500; // 최소 0.5초 간격 (초당 최대 2개)

const DamageFloat: React.FC = () => {
  const [floats, setFloats] = useState<FloatingDamage[]>([]);
  const counterRef = useRef(0);
  const lastSpawnRef = useRef(0);
  const state = useGameStore((s) => s);

  useEffect(() => {
    // DPS/10 단위로 시각화
    const interval = setInterval(() => {
      const now = Date.now();
      if (now - lastSpawnRef.current < MIN_INTERVAL_MS) return;

      const dps = calculateTotalDPS(state);
      if (dps.lte(0)) return;

      const damagePerDisplay = dps.div(10);
      const id = counterRef.current++;
      lastSpawnRef.current = now;

      const x = 30 + Math.random() * 40; // 30~70%

      setFloats((prev) => {
        const trimmed = prev.slice(-(MAX_FLOATS - 1));
        return [...trimmed, { id, value: damagePerDisplay, x }];
      });

      // 0.9초 후 제거
      setTimeout(() => {
        setFloats((prev) => prev.filter((f) => f.id !== id));
      }, 900);
    }, MIN_INTERVAL_MS);

    return () => clearInterval(interval);
  }, [state]);

  return (
    <div style={styles.container} aria-hidden="true">
      {floats.map((f) => (
        <span
          key={f.id}
          style={{
            ...styles.float,
            left: `${f.x}%`,
          }}
        >
          -{formatNumber(f.value)}
        </span>
      ))}
    </div>
  );
};

const styles: Record<string, React.CSSProperties> = {
  container: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    pointerEvents: 'none',
    overflow: 'hidden',
  },
  float: {
    position: 'absolute',
    bottom: '30%',
    transform: 'translateX(-50%)',
    color: '#FF6644',
    fontWeight: 700,
    fontSize: 'var(--font-size-sm)',
    textShadow: '0 1px 4px rgba(0,0,0,0.8)',
    animation: 'fadeUpOut 0.8s ease-out forwards',
    whiteSpace: 'nowrap',
    zIndex: 10,
  },
};

export default DamageFloat;
