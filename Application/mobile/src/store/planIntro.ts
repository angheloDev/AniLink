import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';

const key = (userId: string) => `anilink.planIntro.${userId}`;

interface PlanIntroState {
  /** userId -> true once that account has passed the plans screen on this device. Missing = not read from storage yet. */
  seen: Record<string, boolean>;
  check: (userId: string) => Promise<void>;
  finish: (userId: string) => Promise<void>;
}

/**
 * Remembers who has passed the plans screen shown right after sign-up. Nobody can subscribe yet, so the
 * only way past it is "Continue in preview mode". Nothing gets locked during the demo (see DEMO_UNLOCKED).
 */
export const usePlanIntro = create<PlanIntroState>((set) => ({
  seen: {},

  async check(userId) {
    let done = false;
    try {
      done = (await AsyncStorage.getItem(key(userId))) === '1';
    } catch {
      /* unreadable storage: show the plans again rather than skip them */
    }
    set((s) => ({ seen: { ...s.seen, [userId]: done } }));
  },

  async finish(userId) {
    set((s) => ({ seen: { ...s.seen, [userId]: true } }));
    try {
      await AsyncStorage.setItem(key(userId), '1');
    } catch {
      /* the in-memory flag still lets them in for this session */
    }
  },
}));
