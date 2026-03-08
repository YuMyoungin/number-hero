import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { useGameStore, SKILL_DATA } from '@numberhero/core';
import { colors } from '../styles/colors';

const skillEmojis: Record<string, string> = {
  power_slash: '⚔️',
  battle_frenzy: '🔥',
  gold_rush: '💰',
  critical_strike: '💥',
};

const SkillBar: React.FC = () => {
  const unlockedIds = useGameStore((s) => s.skills.unlockedIds);
  const cooldowns = useGameStore((s) => s.skills.cooldowns);
  const activateSkill = useGameStore((s) => s.activateSkill);

  return (
    <View style={styles.container}>
      {SKILL_DATA.map((skill) => {
        const isUnlocked = unlockedIds.includes(skill.id);
        const cooldown = cooldowns[skill.id] ?? 0;
        const isOnCooldown = cooldown > 0;
        const emoji = skillEmojis[skill.id] ?? '✨';
        const cooldownPercent = isOnCooldown ? (cooldown / skill.cooldown) * 100 : 0;

        return (
          <TouchableOpacity
            key={skill.id}
            style={[
              styles.skillBtn,
              isUnlocked && !isOnCooldown && styles.skillReady,
              isUnlocked && isOnCooldown && styles.skillCooldown,
              !isUnlocked && styles.skillLocked,
            ]}
            onPress={() => {
              if (isUnlocked && !isOnCooldown) {
                activateSkill(skill.id);
              }
            }}
            disabled={!isUnlocked || isOnCooldown}
            activeOpacity={0.7}
          >
            {/* 쿨타임 오버레이 */}
            {isUnlocked && isOnCooldown && (
              <View
                style={[
                  styles.cooldownOverlay,
                  { height: `${cooldownPercent}%` as any },
                ]}
              />
            )}
            <Text style={styles.skillEmoji}>
              {isUnlocked ? emoji : '🔒'}
            </Text>
            <Text style={styles.cooldownText}>
              {isUnlocked && isOnCooldown
                ? `${Math.ceil(cooldown)}s`
                : isUnlocked
                ? `${skill.cooldown}s`
                : ''}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    gap: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    justifyContent: 'center',
  },
  skillBtn: {
    width: 60,
    height: 60,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: colors.border,
    padding: 4,
    gap: 2,
  },
  skillReady: {
    backgroundColor: '#1a1a3a',
    borderColor: 'rgba(255,140,0,0.4)',
  },
  skillCooldown: {
    backgroundColor: 'rgba(10,10,30,0.8)',
    borderColor: 'rgba(255,255,255,0.08)',
  },
  skillLocked: {
    backgroundColor: 'rgba(10,10,26,0.5)',
    borderColor: 'rgba(255,255,255,0.05)',
    opacity: 0.4,
  },
  cooldownOverlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: 'rgba(0,0,0,0.6)',
  },
  skillEmoji: {
    fontSize: 22,
    zIndex: 1,
  },
  cooldownText: {
    fontSize: 9,
    color: colors.textSecondary,
    fontWeight: '600',
    zIndex: 1,
  },
});

export default SkillBar;
