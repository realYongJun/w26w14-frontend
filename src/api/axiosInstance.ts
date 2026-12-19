import axios, {
  AxiosHeaders,
  type AxiosError,
  type InternalAxiosRequestConfig,
} from 'axios';
import { toast } from 'sonner';
import { navigateToLogin } from '@/lib/navigation';
import { useNetworkStore } from '@/lib/networkStore';
import { queryClient } from '@/lib/queryClient';
import { useAuthStore } from '@/store/useAuthStore';
import type { RefreshTokenRequest, SupabaseTokenResponse } from '@/types/api';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:8080';

export const axiosInstance = axios.create({
  baseURL: API_BASE_URL,
  timeout: 60_000,
  headers: {
    'Content-Type': 'application/json',
  },
});

/**
 * 토큰 재발급 전용 클라이언트.
 * 인터셉터를 거치지 않으므로 재발급 재귀 호출이 발생하지 않는다.
 */
const refreshClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 60_000,
  headers: {
    'Content-Type': 'application/json',
  },
});

interface RetryableRequestConfig extends InternalAxiosRequestConfig {
  _retry?: boolean;
}

const AUTH_PATHS = [
  '/api/v1/auth/login',
  '/api/v1/auth/signup',
  '/api/v1/auth/refresh',
  '/api/v1/auth/logout',
];

const NO_AUTH_HEADER_PATHS = [
  '/api/v1/auth/login',
  '/api/v1/auth/signup',
  '/api/v1/auth/refresh',
];

function matchesPath(url: string | undefined, paths: string[]): boolean {
  if (!url) return false;
  return paths.some((path) => url.includes(path));
}

let refreshPromise: Promise<string> | null = null;

function handleSessionExpired() {
  const authState = useAuthStore.getState();
  if (!authState.accessToken && !authState.refreshToken) {
    return;
  }
  authState.clearAuth();
  queryClient.clear();
  toast.error('인증이 만료되었습니다. 다시 로그인해 주세요.');
  navigateToLogin();
}

function requestNewAccessToken(): Promise<string> {
  const { refreshToken } = useAuthStore.getState();

  if (!refreshToken) {
    return Promise.reject(new Error('Refresh token is missing.'));
  }

  if (!refreshPromise) {
    const payload: RefreshTokenRequest = { refreshToken };
    refreshPromise = refreshClient
      .post<SupabaseTokenResponse>('/api/v1/auth/refresh', payload)
      .then(({ data }) => {
        if (!data?.access_token) {
          throw new Error('토큰 재발급 응답이 올바르지 않습니다.');
        }
        useAuthStore.getState().setTokens({
          accessToken: data.access_token,
          refreshToken: data.refresh_token ?? refreshToken,
        });
        return data.access_token;
      })
      .finally(() => {
        refreshPromise = null;
      });
  }

  return refreshPromise;
}

axiosInstance.interceptors.request.use(
  (config) => {
    const token = useAuthStore.getState().accessToken;
    if (token && !matchesPath(config.url, NO_AUTH_HEADER_PATHS)) {
      config.headers = AxiosHeaders.from(config.headers);
      config.headers.set('Authorization', `Bearer ${token}`);
    }
    useNetworkStore.getState().requestStarted();
    return config;
  },
  (error: unknown) => Promise.reject(error),
);

axiosInstance.interceptors.response.use(
  (response) => {
    useNetworkStore.getState().requestEnded();
    return response;
  },
  async (error: AxiosError) => {
    useNetworkStore.getState().requestEnded();

    const originalRequest = error.config as RetryableRequestConfig | undefined;
    const status = error.response?.status;

    if (!originalRequest || status !== 401) {
      return Promise.reject(error);
    }

    // 로그인/회원가입/재발급/로그아웃 요청은 재발급 대상에서 제외한다.
    if (matchesPath(originalRequest.url, AUTH_PATHS)) {
      return Promise.reject(error);
    }

    // 이미 한 번 재시도한 요청이 다시 401이면 세션을 정리한다.
    if (originalRequest._retry) {
      handleSessionExpired();
      return Promise.reject(error);
    }

    originalRequest._retry = true;

    const { refreshToken } = useAuthStore.getState();
    if (!refreshToken) {
      handleSessionExpired();
      return Promise.reject(error);
    }

    try {
      const newAccessToken = await requestNewAccessToken();
      originalRequest.headers = AxiosHeaders.from(originalRequest.headers);
      originalRequest.headers.set('Authorization', `Bearer ${newAccessToken}`);
      return axiosInstance(originalRequest);
    } catch (refreshError) {
      handleSessionExpired();
      return Promise.reject(refreshError);
    }
  },
);

export { API_BASE_URL };
