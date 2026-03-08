import React from 'react';
import { useGameStore, SKILL_DATA } from '@numberhero/core';

const SkillBar: React.FC = () => {
  const unlockedIds = useGameStore((s) => s.skills.unlockedIds);
  const cooldowns = useGameStore((s) => s.skills.cooldowns);
  const activateSkill = useGameStore((s) => s.activateSkill);

  const skillEmojis: Record<string, string> = {
    power_slash: '⚔️',
    battle_frenzy: '🔥',
    gold_rush: '💰',
    critical_strike: '💥',
  };

  return (
    <div style={styles.container}>
      {SKILL_DATA.map((skill) => {
        const isUnlocked = unlockedIds.includes(skill.id);
        const cooldown = cooldowns[skill.id] ?? 0;
        const isOnCooldown = cooldown > 0;
        const emoji = skillEmojis[skill.id] ?? '✨';
        const cooldownPercent = isOnCooldown ? (cooldown / skill.cooldown) * 100 : 0;

        return (
          <button
            key={skill.id}
            style={{
              ...styles.skillBtn,
              ...(isUnlocked && !isOnCooldown ? styles.skillReady : {}),
              ...(isUnlocked && isOnCooldown ? styles.skillCooldown : {}),
              ...(!isUnlocked ? styles.skillLocked : {}),
            }}
            onClick={() => {
              if (isUnlocked && !isOnCooldown) {
                activateSkill(skill.id);
              }
            }}
            disabled={!isUnlocked || isOnCooldown}
            aria-label={isUnlocked ? skill.nameKo : '잠김'}
          >
            {/* 쿨타임 오버레이 */}
            {isUnlocked && isOnCooldown && (
              <div
                style={{
                  ...styles.cooldownOverlay,
                  height: `${cooldownPercent}%`,
                }}
              />
            )}
            <span style={styles.skillEmoji}>
              {isUnlocked ? emoji : '🔒'}
            </span>
            <span style={styles.skillCooldownText}>
              {isUnlocked && isOnCooldown
                ? `${Math.ceil(cooldown)}s`
                : isUnlocked
                  ? `${skill.cooldown}s`
                  : ''}
            </span>
          </button>
        );
      })}
    </div>
  );
};

const styles: Record<string, React.CSSProperties> = {
  container: {
    display: 'flex',
    gap: 8,
    padding: '8px 12px',
    justifyContent: 'center',
  },
  skillBtn: {
    width: 60,
    height: 60,
    borderRadius: 'var(--radius-md)',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
    position: 'relative',
    overflow: 'hidden',
    border: '1px solid var(--color-border)',
    transition: 'transform 0.08s ease',
    padding: 4,
  },
  skillReady: {
    background: 'linear-gradient(145deg, #1a1a3a, #2a2a4a)',
    border: '1px solid rgba(255, 140, 0, 0.4)',
    boxShadow: '0 2px 8px rgba(0,0,0,0.4)',
    cursor: 'pointer',
  },
  skillCooldown: {
    background: 'rgba(10, 10, 30, 0.8)',
    border: '1px solid rgba(255,255,255,0.08)',
    cursor: 'not-allowed',
  },
  skillLocked: {
    background: 'rgba(10, 10, 26, 0.5)',
    border: '1px solid rgba(255,255,255,0.05)',
    opacity: 0.4,
    cursor: 'not-allowed',
  },
  cooldownOverlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    background: 'rgba(0, 0, 0, 0.6)',
    transition: 'height 0.1s linear',
    pointerEvents: 'none',
  },
  skillEmoji: {
    fontSize: 22,
    zIndex: 1,
    position: 'relative',
  },
  skillCooldownText: {
    fontSize: 9,
    color: 'var(--color-text-secondary)',
    fontWeight: 600,
    zIndex: 1,
    position: 'relative',
  },
};

export default SkillBar;
