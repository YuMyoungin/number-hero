import React, { useEffect, useState } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { Text, View } from 'react-native';
import { useGameStore, loadGame, gameLoop, createAutoSave } from '@numberhero/core';
import { asyncStorageAdapter } from './src/storage/asyncStorageAdapter';
import { useAppState } from './src/hooks/useAppState';
import BattleScreen from './src/screens/BattleScreen';
import HeroScreen from './src/screens/HeroScreen';
import AchievementScreen from './src/screens/AchievementScreen';
import PrestigeScreen from './src/screens/PrestigeScreen';
import OfflineRewardModal from './src/components/OfflineRewardModal';
import { colors } from './src/styles/colors';

const Tab = createBottomTabNavigator();

interface OfflineInfo {
  goldAmount: string;
  elapsedSeconds: number;
}

export default function App() {
  const [isLoaded, setIsLoaded] = useState(false);
  const [offlineReward, setOfflineReward] = useState<OfflineInfo | null>(null);

  useEffect(() => {
    const init = async () => {
      const saved = await loadGame(asyncStorageAdapter);
      if (saved) {
        const store = useGameStore.getState();
        if (saved.gold !== undefined) store.setGold(saved.gold);
        if (saved.combat?.currentStage !== undefined) {
          store.setStage(saved.combat.currentStage);
        }
      }
      setIsLoaded(true);
      gameLoop.start();
    };
    void init();

    const autoSave = createAutoSave(asyncStorageAdapter);
    const autoSaveInterval = setInterval(() => {
      autoSave(useGameStore.getState());
    }, 30000);

    return () => {
      gameLoop.stop();
      clearInterval(autoSaveInterval);
    };
  }, []);

  useAppState({
    onOfflineReward: (goldAmount, elapsedSeconds) => {
      setOfflineReward({ goldAmount, elapsedSeconds });
    },
  });

  if (!isLoaded) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.background, justifyContent: 'center', alignItems: 'center' }}>
        <Text style={{ color: colors.textSecondary }}>로딩 중...</Text>
      </View>
    );
  }

  return (
    <SafeAreaProvider>
      <NavigationContainer>
        <Tab.Navigator
          screenOptions={{
            headerShown: false,
            tabBarStyle: {
              backgroundColor: colors.card,
              borderTopColor: colors.border,
            },
            tabBarActiveTintColor: colors.accentOrange,
            tabBarInactiveTintColor: colors.textSecondary,
          }}
        >
          <Tab.Screen
            name="Battle"
            component={BattleScreen}
            options={{
              tabBarLabel: '메인',
              tabBarIcon: ({ color }) => <Text style={{ fontSize: 18, color }}>🗡️</Text>,
            }}
          />
          <Tab.Screen
            name="Heroes"
            component={HeroScreen}
            options={{
              tabBarLabel: '용사',
              tabBarIcon: ({ color }) => <Text style={{ fontSize: 18, color }}>👥</Text>,
            }}
          />
          <Tab.Screen
            name="Achievements"
            component={AchievementScreen}
            options={{
              tabBarLabel: '업적',
              tabBarIcon: ({ color }) => <Text style={{ fontSize: 18, color }}>🏆</Text>,
            }}
          />
          <Tab.Screen
            name="Prestige"
            component={PrestigeScreen}
            options={{
              tabBarLabel: '명성',
              tabBarIcon: ({ color }) => <Text style={{ fontSize: 18, color }}>👑</Text>,
            }}
          />
        </Tab.Navigator>
      </NavigationContainer>

      {offlineReward && (
        <OfflineRewardModal
          goldAmount={offlineReward.goldAmount}
          elapsedSeconds={offlineReward.elapsedSeconds}
          onClose={() => setOfflineReward(null)}
        />
      )}
    </SafeAreaProvider>
  );
}
