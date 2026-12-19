import { axiosInstance } from './axiosInstance';
import type {
  CreateHobbyRequest,
  HobbyResponse,
  UpdateHobbyRequest,
} from '@/types/api';

export async function getAllHobbies(): Promise<HobbyResponse[]> {
  const { data } = await axiosInstance.get<HobbyResponse[]>('/api/v1/hobbies');
  return data;
}

export async function getHobby(id: string): Promise<HobbyResponse> {
  const { data } = await axiosInstance.get<HobbyResponse>(`/api/v1/hobbies/${id}`);
  return data;
}

export async function createHobby(payload: CreateHobbyRequest): Promise<HobbyResponse> {
  const { data } = await axiosInstance.post<HobbyResponse>('/api/v1/hobbies', payload);
  return data;
}

export async function updateHobby(id: string, payload: UpdateHobbyRequest): Promise<HobbyResponse> {
  const { data } = await axiosInstance.put<HobbyResponse>(`/api/v1/hobbies/${id}`, payload);
  return data;
}

export async function deleteHobby(id: string): Promise<void> {
  await axiosInstance.delete(`/api/v1/hobbies/${id}`);
}
