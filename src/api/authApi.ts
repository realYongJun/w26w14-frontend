import { axiosInstance } from './axiosInstance';
import type { AuthRequest, RefreshTokenRequest, SupabaseTokenResponse } from '@/types/api';

export async function signup(payload: AuthRequest): Promise<Record<string, unknown>> {
  const { data } = await axiosInstance.post<Record<string, unknown>>('/api/v1/auth/signup', payload);
  return data;
}

export async function login(payload: AuthRequest): Promise<SupabaseTokenResponse> {
  const { data } = await axiosInstance.post<SupabaseTokenResponse>('/api/v1/auth/login', payload);
  return data;
}

export async function refreshToken(payload: RefreshTokenRequest): Promise<SupabaseTokenResponse> {
  const { data } = await axiosInstance.post<SupabaseTokenResponse>('/api/v1/auth/refresh', payload);
  return data;
}

export async function logout(): Promise<void> {
  await axiosInstance.post('/api/v1/auth/logout');
}
