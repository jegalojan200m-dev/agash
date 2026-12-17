import { sessionStorageManager } from '../session-storage';
import { API_CONFIG } from '../../config/api.config';
import { AuthTokens } from '../../types/auth.types';

class TokenRefreshManager {
  private isRefreshing = false;
  private refreshPromise: Promise<string | null> | null = null;

  async getValidToken(): Promise<string | null> {
    const accessToken = sessionStorageManager.getAccessToken();
    return accessToken;
  }

  async refreshToken(): Promise<string | null> {
    if (this.isRefreshing && this.refreshPromise) {
      return this.refreshPromise;
    }

    const currentRefreshToken = sessionStorageManager.getRefreshToken();
    if (!currentRefreshToken) {
      sessionStorageManager.clearSession();
      return null;
    }

    this.isRefreshing = true;
    this.refreshPromise = (async () => {
      try {
        const response = await fetch(`${API_CONFIG.baseUrl}${API_CONFIG.endpoints.auth.refresh}`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ refreshToken: currentRefreshToken }),
        });

        if (!response.ok) {
          sessionStorageManager.clearSession();
          if (typeof window !== 'undefined' && !window.location.pathname.startsWith('/login')) {
            window.location.href = '/login';
          }
          return null;
        }

        const data = (await response.json()) as AuthTokens;
        if (data.accessToken) {
          sessionStorageManager.setAccessToken(data.accessToken);
          if (data.refreshToken) {
            sessionStorageManager.setRefreshToken(data.refreshToken);
          }
          return data.accessToken;
        }

        sessionStorageManager.clearSession();
        return null;
      } catch (err) {
        sessionStorageManager.clearSession();
        return null;
      } finally {
        this.isRefreshing = false;
        this.refreshPromise = null;
      }
    })();

    return this.refreshPromise;
  }
}

export const refreshManager = new TokenRefreshManager();
