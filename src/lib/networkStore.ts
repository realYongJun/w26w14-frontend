import { create } from 'zustand';

interface NetworkState {
  pendingCount: number;
  isSlow: boolean;
  requestStarted: () => void;
  requestEnded: () => void;
}

let slowTimer: ReturnType<typeof setTimeout> | null = null;

function clearSlowTimer() {
  if (slowTimer) {
    clearTimeout(slowTimer);
    slowTimer = null;
  }
}

/**
 * 첫 요청이 3초 이상 지연되면 백엔드 대기 안내를 표시하기 위한 상태.
 */
export const useNetworkStore = create<NetworkState>((set, get) => ({
  pendingCount: 0,
  isSlow: false,
  requestStarted: () => {
    const nextCount = get().pendingCount + 1;
    set({ pendingCount: nextCount });
    if (nextCount === 1 && !slowTimer) {
      slowTimer = setTimeout(() => {
        slowTimer = null;
        if (get().pendingCount > 0) {
          set({ isSlow: true });
        }
      }, 3000);
    }
  },
  requestEnded: () => {
    const nextCount = Math.max(0, get().pendingCount - 1);
    if (nextCount === 0) {
      clearSlowTimer();
      set({ pendingCount: 0, isSlow: false });
    } else {
      set({ pendingCount: nextCount });
    }
  },
}));
