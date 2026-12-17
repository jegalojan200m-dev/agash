import { apiClient } from '../../libs/api/api-client';
import { API_CONFIG } from '../../config/api.config';
import { sessionStorageManager } from '../../libs/session-storage';
import { AuthResponse, LoginRequest, UserProfile } from '../../types/auth.types';

export const authService = {
  async login(credentials: LoginRequest): Promise<AuthResponse> {
    const data = await apiClient.post<AuthResponse>(API_CONFIG.endpoints.auth.login, credentials, {
      skipAuth: true,
    });
    if (data.accessToken) {
      sessionStorageManager.setAccessToken(data.accessToken);
      if (data.refreshToken) {
        sessionStorageManager.setRefreshToken(data.refreshToken);
      }
      if (data.user) {
        sessionStorageManager.setUser(data.user);
      }
    }
    return data;
  },

  async getCurrentUser(): Promise<UserProfile> {
    const user = await apiClient.get<UserProfile>(API_CONFIG.endpoints.auth.me);
    sessionStorageManager.setUser(user);
    return user;
  },

  logout(): void {
    sessionStorageManager.clearSession();
    if (typeof window !== 'undefined') {
      window.location.href = '/login';
    }
  },

  getCurrentSessionUser(): UserProfile | null {
    return sessionStorageManager.getUser();
  },

  isAuthenticated(): boolean {
    return sessionStorageManager.isAuthenticated();
  },
};
