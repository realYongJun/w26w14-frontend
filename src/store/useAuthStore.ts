import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

interface AuthState {
  accessToken: string | null;
  refreshToken: string | null;
  email: string | null;
  isAuthenticated: boolean;
  setAuth: (payload: { accessToken: string; refreshToken: string; email: string }) => void;
  setTokens: (tokens: { accessToken: string; refreshToken?: string }) => void;
  clearAuth: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      accessToken: null,
      refreshToken: null,
      email: null,
      isAuthenticated: false,
      setAuth: ({ accessToken, refreshToken, email }) =>
        set({
          accessToken,
          refreshToken,
          email,
          isAuthenticated: true,
        }),
      setTokens: ({ accessToken, refreshToken }) =>
        set((state) => ({
          accessToken,
          refreshToken: refreshToken ?? state.refreshToken,
          isAuthenticated: true,
        })),
      clearAuth: () =>
        set({
          accessToken: null,
          refreshToken: null,
          email: null,
          isAuthenticated: false,
        }),
    }),
    {
      name: 'w26w14-hobby-auth',
      storage: createJSONStorage(() => sessionStorage),
      partialize: (state) => ({
        accessToken: state.accessToken,
        refreshToken: state.refreshToken,
        email: state.email,
        isAuthenticated: state.isAuthenticated,
      }),
    },
  ),
);
