import React from 'react';
import {
  Modal,
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import { colors } from '../styles/colors';

interface OfflineRewardModalProps {
  goldAmount: string;
  elapsedSeconds: number;
  onClose: () => void;
}

function formatElapsed(seconds: number): string {
  if (seconds < 60) return `${seconds}초`;
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}분`;
  const hours = Math.floor(minutes / 60);
  const remainMins = minutes % 60;
  return remainMins > 0 ? `${hours}시간 ${remainMins}분` : `${hours}시간`;
}

const OfflineRewardModal: React.FC<OfflineRewardModalProps> = ({
  goldAmount,
  elapsedSeconds,
  onClose,
}) => {
  return (
    <Modal
      visible={true}
      transparent={true}
      animationType="fade"
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <View style={styles.dialog}>
          <Text style={styles.icon}>💰</Text>
          <Text style={styles.title}>오프라인 보상</Text>
          <Text style={styles.desc}>
            {formatElapsed(elapsedSeconds)} 동안 자리를 비웠습니다.
          </Text>
          <Text style={styles.goldAmount}>{goldAmount}</Text>
          <Text style={styles.goldLabel}>골드 획득!</Text>
          <TouchableOpacity style={styles.closeBtn} onPress={onClose}>
            <Text style={styles.closeBtnText}>확인</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.75)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  dialog: {
    backgroundColor: colors.card,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(255,215,0,0.3)',
    padding: 28,
    alignItems: 'center',
    maxWidth: 300,
    width: '100%',
  },
  icon: {
    fontSize: 48,
    marginBottom: 12,
  },
  title: {
    fontSize: 20,
    fontWeight: '700',
    color: colors.textPrimary,
    marginBottom: 8,
  },
  desc: {
    fontSize: 14,
    color: colors.textSecondary,
    textAlign: 'center',
    marginBottom: 16,
    lineHeight: 20,
  },
  goldAmount: {
    fontSize: 28,
    fontWeight: '800',
    color: colors.accentGold,
    marginBottom: 4,
  },
  goldLabel: {
    fontSize: 14,
    color: colors.textSecondary,
    marginBottom: 24,
  },
  closeBtn: {
    backgroundColor: colors.accentOrange,
    paddingVertical: 12,
    paddingHorizontal: 40,
    borderRadius: 8,
  },
  closeBtnText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#FFFFFF',
  },
});

export default OfflineRewardModal;
