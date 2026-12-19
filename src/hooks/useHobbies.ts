import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  createHobby,
  deleteHobby,
  getAllHobbies,
  getHobby,
  updateHobby,
} from '@/api/hobbyApi';
import { getApiErrorStatus } from '@/lib/apiError';
import type { CreateHobbyRequest, UpdateHobbyRequest } from '@/types/api';

export const hobbyKeys = {
  all: ['hobbies'] as const,
  list: ['hobbies'] as const,
  detail: (id: string) => ['hobbies', id] as const,
};

export function useHobbiesQuery() {
  return useQuery({
    queryKey: hobbyKeys.list,
    queryFn: getAllHobbies,
  });
}

export function useHobbyQuery(id: string | undefined) {
  return useQuery({
    queryKey: hobbyKeys.detail(id ?? ''),
    queryFn: () => getHobby(id as string),
    enabled: Boolean(id),
    retry: (failureCount, error) => {
      if (getApiErrorStatus(error) === 404) {
        return false;
      }
      return failureCount < 1;
    },
  });
}

export function useCreateHobbyMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: CreateHobbyRequest) => createHobby(payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: hobbyKeys.list, exact: true });
    },
  });
}

export function useUpdateHobbyMutation(id: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: UpdateHobbyRequest) => updateHobby(id, payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: hobbyKeys.list, exact: true });
      void queryClient.invalidateQueries({ queryKey: hobbyKeys.detail(id) });
    },
  });
}

export function useDeleteHobbyMutation(id: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => deleteHobby(id),
    onSuccess: () => {
      queryClient.removeQueries({ queryKey: hobbyKeys.detail(id), exact: true });
      void queryClient.invalidateQueries({ queryKey: hobbyKeys.list, exact: true });
    },
  });
}
