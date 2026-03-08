import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { useGameStore, checkLimitBreakCondition } from '@numberhero/core';
import { colors } from '../styles/colors';

const LimitBreakButton: React.FC = () => {
  const [flashing, setFlashing] = useState(false);
  const state = useGameStore((s) => s);
  const activateLimitBreak = useGameStore((s) => s.activateLimitBreak);

  const canBreak = checkLimitBreakCondition(state);

  const handlePress = () => {
    if (!canBreak) return;
    activateLimitBreak();
    setFlashing(true);
    setTimeout(() => setFlashing(false), 600);
  };

  return (
    <View style={styles.wrapper}>
      <TouchableOpacity
        style={[
          styles.button,
          canBreak ? styles.buttonActive : styles.buttonInactive,
          flashing && styles.buttonFlash,
        ]}
        onPress={handlePress}
        disabled={!canBreak}
        activeOpacity={0.8}
      >
        <Text style={styles.icon}>💥</Text>
        <Text style={[styles.label, !canBreak && styles.labelDisabled]}>한계돌파!</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    borderRadius: 8,
    gap: 8,
  },
  buttonActive: {
    backgroundColor: colors.danger,
    shadowColor: colors.danger,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.6,
    shadowRadius: 12,
    elevation: 8,
  },
  buttonInactive: {
    backgroundColor: 'rgba(255,255,255,0.06)',
    opacity: 0.4,
  },
  buttonFlash: {
    backgroundColor: '#FFFFFF',
  },
  icon: {
    fontSize: 18,
  },
  label: {
    fontSize: 16,
    fontWeight: '800',
    color: '#FFFFFF',
    letterSpacing: 1,
  },
  labelDisabled: {
    color: 'rgba(255,255,255,0.3)',
  },
});

export default LimitBreakButton;
