import AsyncStorage from '@react-native-async-storage/async-storage';
import type { StorageAdapter } from '@numberhero/core';

export const asyncStorageAdapter: StorageAdapter = {
  getItem: async (key: string) => {
    return AsyncStorage.getItem(key);
  },
  setItem: async (key: string, value: string) => {
    await AsyncStorage.setItem(key, value);
  },
};
