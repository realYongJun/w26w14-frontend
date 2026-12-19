export interface AuthRequest {
  email: string;
  password: string;
}

export interface SupabaseTokenResponse {
  access_token: string;
  refresh_token: string;
  expires_in: number;
  token_type: string;
}

export interface RefreshTokenRequest {
  refreshToken: string;
}

export interface HobbyResponse {
  id: string;
  createdAt: string;
  userId: string;
  name: string;
  category: string;
  rating: number;
  description: string;
}

export interface CreateHobbyRequest {
  name: string;
  category: string;
  rating: number;
  description: string;
}

export interface UpdateHobbyRequest {
  name: string;
  category: string;
  rating: number;
  description: string;
}

export interface HobbyFormValues {
  name: string;
  category: string;
  rating: number;
  description: string;
}
