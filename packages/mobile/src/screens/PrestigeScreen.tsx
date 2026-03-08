import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Modal,
  Alert,
  StyleSheet,
} from 'react-native';
import * as Clipboard from 'expo-clipboard';
import {
  useGameStore,
  calculatePrestigePoints,
  getOptimalPrestigeMessage,
  PRESTIGE_UPGRADES,
  exportSave,
  importSave,
} from '@numberhero/core';
import { colors } from '../styles/colors';

const PrestigeScreen: React.FC = () => {
  const [showConfirm, setShowConfirm] = useState(false);

  const prestigeState = useGameStore((s) => s.prestige);
  const highestStage = useGameStore((s) => s.combat.highestStage);
  const executePrestige = useGameStore((s) => s.executePrestige);
  const buyPrestigeUpgrade = useGameStore((s) => s.buyPrestigeUpgrade);
  const state = useGameStore((s) => s);
  const setGold = useGameStore((s) => s.setGold);
  const setStage = useGameStore((s) => s.setStage);

  const earnablePoints = calculatePrestigePoints(highestStage);
  const availablePoints = prestigeState.totalPoints - prestigeState.spentPoints;
  const optimalMessage = getOptimalPrestigeMessage(state);

  const handlePrestige = () => {
    executePrestige();
    setShowConfirm(false);
  };

  const handleExport = async () => {
    try {
      const encoded = exportSave(state);
      await Clipboard.setStringAsync(encoded);
      Alert.alert('내보내기 완료', '저장 데이터가 클립보드에 복사되었습니다.');
    } catch {
      Alert.alert('오류', '내보내기에 실패했습니다.');
    }
  };

  const handleImport = async () => {
    try {
      const text = await Clipboard.getStringAsync();
      if (!text) {
        Alert.alert('오류', '클립보드가 비어 있습니다.');
        return;
      }
      const imported = importSave(text);
      if (!imported) {
        Alert.alert('오류', '유효하지 않은 저장 데이터입니다.');
        return;
      }
      if (imported.gold !== undefined) setGold(imported.gold);
      if (imported.combat?.currentStage !== undefined) {
        setStage(imported.combat.currentStage);
      }
      Alert.alert('가져오기 완료', '저장 데이터를 성공적으로 불러왔습니다.');
    } catch {
      Alert.alert('오류', '가져오기에 실패했습니다.');
    }
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.contentContainer}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.header}>
        <Text style={styles.title}>명성</Text>
      </View>

      {/* 명성 현황 카드 */}
      <View style={styles.prestigeCard}>
        <View style={styles.prestigeRow}>
          <Text style={styles.label}>명성 횟수</Text>
          <Text style={styles.value}>{prestigeState.count}회</Text>
        </View>
        <View style={styles.prestigeRow}>
          <Text style={styles.label}>보유 포인트</Text>
          <Text style={[styles.value, { color: colors.accentGold }]}>
            {availablePoints} pt
          </Text>
        </View>
        <View style={styles.prestigeRow}>
          <Text style={styles.label}>총 포인트</Text>
          <Text style={styles.value}>{prestigeState.totalPoints} pt</Text>
        </View>
      </View>

      {/* 지금 명성 시 획득 포인트 */}
      <View style={styles.earnCard}>
        <Text style={styles.earnTitle}>지금 명성하면</Text>
        <Text style={styles.earnPoints}>+{earnablePoints} pt</Text>
        {optimalMessage ? (
          <Text style={styles.optimalMsg}>{optimalMessage}</Text>
        ) : earnablePoints > 0 ? (
          <Text style={styles.optimalMsgGood}>최적 명성 시점입니다!</Text>
        ) : null}
      </View>

      {/* 명성 버튼 */}
      <TouchableOpacity
        style={[styles.prestigeBtn, earnablePoints === 0 && styles.prestigeBtnDisabled]}
        onPress={() => earnablePoints > 0 && setShowConfirm(true)}
        disabled={earnablePoints === 0}
        activeOpacity={0.8}
      >
        <Text style={[styles.prestigeBtnText, earnablePoints === 0 && styles.prestigeBtnTextDisabled]}>
          👑 명성 실행
        </Text>
      </TouchableOpacity>

      {/* 명성 상점 */}
      <View style={styles.shopSection}>
        <Text style={styles.shopTitle}>명성 상점</Text>
        <View style={styles.shopList}>
          {PRESTIGE_UPGRADES.map((upgrade) => {
            const currentLevel = prestigeState.upgrades[upgrade.id] ?? 0;
            const cost = upgrade.cost(currentLevel);
            const isMaxLevel = currentLevel >= upgrade.maxLevel;
            const canAfford = availablePoints >= cost && !isMaxLevel;

            return (
              <View key={upgrade.id} style={styles.shopItem}>
                <View style={styles.shopItemInfo}>
                  <Text style={styles.shopItemName}>{upgrade.nameKo}</Text>
                  <Text style={styles.shopItemLevel}>
                    Lv. {currentLevel} / {upgrade.maxLevel}
                  </Text>
                </View>
                <TouchableOpacity
                  style={[styles.buyBtn, canAfford ? styles.buyBtnActive : styles.buyBtnDisabled]}
                  onPress={() => {
                    if (canAfford) buyPrestigeUpgrade(upgrade.id);
                  }}
                  disabled={!canAfford}
                >
                  <Text style={[styles.buyBtnText, !canAfford && styles.buyBtnTextDisabled]}>
                    {isMaxLevel ? 'MAX' : `${cost} pt`}
                  </Text>
                </TouchableOpacity>
              </View>
            );
          })}
        </View>
      </View>

      {/* 내보내기 / 가져오기 */}
      <View style={styles.dataSection}>
        <Text style={styles.shopTitle}>데이터 관리</Text>
        <View style={styles.dataButtons}>
          <TouchableOpacity style={styles.dataBtn} onPress={handleExport} activeOpacity={0.8}>
            <Text style={styles.dataBtnText}>📋 내보내기</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.dataBtn} onPress={handleImport} activeOpacity={0.8}>
            <Text style={styles.dataBtnText}>📥 가져오기</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* 명성 확인 모달 */}
      <Modal
        visible={showConfirm}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setShowConfirm(false)}
      >
        <TouchableOpacity
          style={styles.overlay}
          activeOpacity={1}
          onPress={() => setShowConfirm(false)}
        >
          <TouchableOpacity
            style={styles.dialog}
            activeOpacity={1}
            onPress={() => {}}
          >
            <Text style={styles.dialogIcon}>👑</Text>
            <Text style={styles.dialogTitle}>명성 실행</Text>
            <Text style={styles.dialogDesc}>
              모든 강화, 골드, 스테이지가 초기화됩니다.{'\n'}
              <Text style={styles.dialogPoints}>+{earnablePoints} 포인트</Text>를 획득합니다.
            </Text>
            <View style={styles.dialogButtons}>
              <TouchableOpacity
                style={[styles.dialogBtn, styles.dialogCancelBtn]}
                onPress={() => setShowConfirm(false)}
              >
                <Text style={styles.dialogCancelBtnText}>취소</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.dialogBtn, styles.dialogConfirmBtn]}
                onPress={handlePrestige}
              >
                <Text style={styles.dialogConfirmBtnText}>명성 실행</Text>
              </TouchableOpacity>
            </View>
          </TouchableOpacity>
        </TouchableOpacity>
      </Modal>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  contentContainer: {
    gap: 12,
    padding: 12,
    paddingBottom: 32,
  },
  header: {
    paddingVertical: 4,
  },
  title: {
    fontSize: 20,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  prestigeCard: {
    backgroundColor: colors.card,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 12,
    gap: 8,
  },
  prestigeRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  label: {
    fontSize: 13,
    color: colors.textSecondary,
  },
  value: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  earnCard: {
    backgroundColor: 'rgba(255,215,0,0.05)',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: 'rgba(255,215,0,0.25)',
    padding: 16,
    alignItems: 'center',
  },
  earnTitle: {
    fontSize: 13,
    color: colors.textSecondary,
    marginBottom: 8,
  },
  earnPoints: {
    fontSize: 32,
    fontWeight: '800',
    color: colors.accentGold,
    marginBottom: 8,
  },
  optimalMsg: {
    fontSize: 11,
    color: colors.textSecondary,
    lineHeight: 18,
    textAlign: 'center',
  },
  optimalMsgGood: {
    fontSize: 13,
    color: colors.success,
    fontWeight: '600',
  },
  prestigeBtn: {
    paddingVertical: 14,
    borderRadius: 8,
    backgroundColor: '#7B1FA2',
    alignItems: 'center',
  },
  prestigeBtnDisabled: {
    backgroundColor: 'rgba(255,255,255,0.06)',
  },
  prestigeBtnText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#FFFFFF',
    letterSpacing: 1,
  },
  prestigeBtnTextDisabled: {
    color: 'rgba(255,255,255,0.3)',
  },
  shopSection: {
    gap: 8,
  },
  shopTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.textPrimary,
    paddingVertical: 4,
  },
  shopList: {
    gap: 6,
  },
  shopItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.card,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 10,
    paddingHorizontal: 12,
  },
  shopItemInfo: {
    flex: 1,
    gap: 3,
  },
  shopItemName: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  shopItemLevel: {
    fontSize: 11,
    color: colors.textSecondary,
  },
  buyBtn: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 6,
    flexShrink: 0,
  },
  buyBtnActive: {
    backgroundColor: '#7B1FA2',
  },
  buyBtnDisabled: {
    backgroundColor: 'rgba(255,255,255,0.06)',
  },
  buyBtnText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  buyBtnTextDisabled: {
    color: 'rgba(255,255,255,0.3)',
  },
  dataSection: {
    gap: 8,
  },
  dataButtons: {
    flexDirection: 'row',
    gap: 10,
  },
  dataBtn: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 8,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
  },
  dataBtnText: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.textPrimary,
  },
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
    borderColor: 'rgba(123,31,162,0.4)',
    padding: 28,
    alignItems: 'center',
    maxWidth: 300,
    width: '100%',
  },
  dialogIcon: {
    fontSize: 40,
    marginBottom: 12,
  },
  dialogTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: colors.textPrimary,
    marginBottom: 12,
  },
  dialogDesc: {
    fontSize: 14,
    color: colors.textSecondary,
    lineHeight: 22,
    textAlign: 'center',
    marginBottom: 20,
  },
  dialogPoints: {
    color: colors.accentGold,
    fontWeight: '700',
  },
  dialogButtons: {
    flexDirection: 'row',
    gap: 10,
    width: '100%',
  },
  dialogBtn: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 8,
    alignItems: 'center',
  },
  dialogCancelBtn: {
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderWidth: 1,
    borderColor: colors.border,
  },
  dialogCancelBtnText: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.textSecondary,
  },
  dialogConfirmBtn: {
    backgroundColor: '#7B1FA2',
  },
  dialogConfirmBtnText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#FFFFFF',
  },
});

export default PrestigeScreen;
