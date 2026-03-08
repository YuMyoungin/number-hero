import type { StorageAdapter } from '@numberhero/core';

/**
 * localStorage를 이용한 StorageAdapter 구현
 * async 인터페이스로 래핑
 */
export const localStorageAdapter: StorageAdapter = {
  async getItem(key: string): Promise<string | null> {
    try {
      return localStorage.getItem(key);
    } catch {
      return null;
    }
  },

  async setItem(key: string, value: string): Promise<void> {
    try {
      localStorage.setItem(key, value);
    } catch {
      // localStorage 용량 초과 등 무시
    }
  },
};
