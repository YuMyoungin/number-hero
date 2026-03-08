import React, { useEffect, useState } from 'react';
import { useGameStore, loadGame, calculateOfflineRewards } from '@numberhero/core';
import { localStorageAdapter } from './storage/localStorageAdapter';
import { useGameLoop } from './hooks/useGameLoop';
import StatsHeader from './components/StatsHeader';
import BattleScreen from './screens/BattleScreen';
import HeroScreen from './screens/HeroScreen';
import AchievementScreen from './screens/AchievementScreen';
import PrestigeScreen from './screens/PrestigeScreen';
import OfflineRewardModal from './components/OfflineRewardModal';
import './styles/global.css';

type TabId = 'battle' | 'heroes' | 'achievements' | 'prestige';

interface OfflineRewardInfo {
  goldAmount: string;
  elapsedSeconds: number;
}

const TABS: { id: TabId; label: string; icon: string }[] = [
  { id: 'battle', label: '메인', icon: '🗡️' },
  { id: 'heroes', label: '용사', icon: '👥' },
  { id: 'achievements', label: '업적', icon: '🏆' },
  { id: 'prestige', label: '명성', icon: '👑' },
];

export default function App() {
  const [activeTab, setActiveTab] = useState<TabId>('battle');
  const [offlineReward, setOfflineReward] = useState<OfflineRewardInfo | null>(null);
  const [isLoaded, setIsLoaded] = useState(false);

  // 게임 로드
  useEffect(() => {
    const initGame = async () => {
      const saved = await loadGame(localStorageAdapter);
      if (saved) {
        const store = useGameStore.getState();
        // 저장된 상태를 store에 반영
        if (saved.gold !== undefined) store.setGold(saved.gold);
        if (saved.combat?.currentStage !== undefined) {
          store.setStage(saved.combat.currentStage);
        }

        // 오프라인 보상 계산
        const lastActive = (saved as { lastActiveTime?: number }).lastActiveTime;
        if (lastActive) {
          const elapsedMs = Date.now() - lastActive;
          if (elapsedMs > 5000) {
            const currentState = useGameStore.getState();
            const offlineGold = calculateOfflineRewards(elapsedMs, currentState);
            if (offlineGold.gt(0)) {
              store.applyOfflineRewards(offlineGold);
              setOfflineReward({
                goldAmount: offlineGold.toString(),
                elapsedSeconds: Math.floor(elapsedMs / 1000),
              });
            }
          }
        }
      }
      setIsLoaded(true);
    };

    void initGame();
  }, []);

  // 게임 루프 (로드 후 시작)
  useGameLoop({
    onOfflineReward: (goldAmount, elapsedSeconds) => {
      setOfflineReward({ goldAmount, elapsedSeconds });
    },
  });

  if (!isLoaded) {
    return (
      <div className="app-container" style={loadingStyles}>
        <div style={spinnerStyle} />
        <span style={{ color: 'var(--color-text-secondary)', marginTop: 16 }}>
          로딩 중...
        </span>
      </div>
    );
  }

  return (
    <div className="app-container">
      {/* 상단 헤더 */}
      <StatsHeader />

      {/* 메인 콘텐츠 영역 */}
      <div style={styles.content}>
        {activeTab === 'battle' && <BattleScreen />}
        {activeTab === 'heroes' && <HeroScreen />}
        {activeTab === 'achievements' && <AchievementScreen />}
        {activeTab === 'prestige' && <PrestigeScreen />}
      </div>

      {/* 하단 탭 바 */}
      <nav style={styles.tabBar}>
        {TABS.map((tab) => (
          <button
            key={tab.id}
            style={{
              ...styles.tabBtn,
              ...(activeTab === tab.id ? styles.tabBtnActive : {}),
            }}
            onClick={() => setActiveTab(tab.id)}
            aria-label={tab.label}
          >
            <span style={styles.tabIcon}>{tab.icon}</span>
            <span style={styles.tabLabel}>{tab.label}</span>
          </button>
        ))}
      </nav>

      {/* 오프라인 보상 모달 */}
      {offlineReward && (
        <OfflineRewardModal
          goldAmount={offlineReward.goldAmount}
          elapsedSeconds={offlineReward.elapsedSeconds}
          onClose={() => setOfflineReward(null)}
        />
      )}
    </div>
  );
}

const loadingStyles: React.CSSProperties = {
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  justifyContent: 'center',
  minHeight: '100vh',
};

const spinnerStyle: React.CSSProperties = {
  width: 40,
  height: 40,
  borderRadius: '50%',
  border: '3px solid rgba(255,255,255,0.1)',
  borderTopColor: 'var(--color-accent-orange)',
  animation: 'spin 0.8s linear infinite',
};

const styles: Record<string, React.CSSProperties> = {
  content: {
    flex: 1,
    overflowY: 'auto',
    paddingBottom: 4,
  },
  tabBar: {
    display: 'flex',
    background: 'var(--color-card)',
    borderTop: '1px solid var(--color-border)',
    flexShrink: 0,
    paddingBottom: 'env(safe-area-inset-bottom, 0px)',
  },
  tabBtn: {
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 3,
    padding: '10px 0',
    background: 'transparent',
    color: 'var(--color-text-secondary)',
    transition: 'color 0.15s ease',
    borderTop: '2px solid transparent',
  },
  tabBtnActive: {
    color: 'var(--color-accent-orange)',
    borderTopColor: 'var(--color-accent-orange)',
  },
  tabIcon: {
    fontSize: 18,
  },
  tabLabel: {
    fontSize: 9,
    fontWeight: 600,
    letterSpacing: 0.5,
  },
};
