import { API_CONFIG } from '../../config/api.config';
import { ApiError } from './api-error';
import { sessionStorageManager } from '../session-storage';
import { refreshManager } from './refresh-manager';

export interface HttpRequestOptions extends RequestInit {
  timeoutMs?: number;
  skipAuth?: boolean;
  params?: Record<string, string | number | boolean | undefined | null>;
}

export async function httpTransport<T>(
  endpoint: string,
  options: HttpRequestOptions = {},
): Promise<T> {
  const { timeoutMs = API_CONFIG.timeoutMs, skipAuth = false, params, ...customConfig } = options;

  let url = endpoint.startsWith('http') ? endpoint : `${API_CONFIG.baseUrl}${endpoint}`;

  if (params) {
    const searchParams = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        searchParams.append(key, String(value));
      }
    });
    const queryString = searchParams.toString();
    if (queryString) {
      url += (url.includes('?') ? '&' : '?') + queryString;
    }
  }

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    Accept: 'application/json',
    ...((customConfig.headers as Record<string, string>) || {}),
  };

  if (!skipAuth) {
    const token = await refreshManager.getValidToken();
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }
  }

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

  try {
    let response = await fetch(url, {
      ...customConfig,
      headers,
      signal: controller.signal,
    });

    // Handle 401 Unauthorized with automatic single retry after refresh
    if (response.status === 401 && !skipAuth) {
      const newToken = await refreshManager.refreshToken();
      if (newToken) {
        headers['Authorization'] = `Bearer ${newToken}`;
        response = await fetch(url, {
          ...customConfig,
          headers,
          signal: controller.signal,
        });
      }
    }

    clearTimeout(timeoutId);

    // Empty response (e.g., 204 No Content)
    if (response.status === 204 || response.headers.get('content-length') === '0') {
      return {} as T;
    }

    const contentType = response.headers.get('content-type');
    let responseData: any = null;

    if (contentType && contentType.includes('application/json')) {
      responseData = await response.json();
    } else {
      const text = await response.text();
      try {
        responseData = JSON.parse(text);
      } catch {
        responseData = text;
      }
    }

    if (!response.ok) {
      throw ApiError.fromResponse(response.status, responseData);
    }

    return responseData as T;
  } catch (err: any) {
    clearTimeout(timeoutId);
    if (err instanceof ApiError) {
      throw err;
    }
    if (err.name === 'AbortError') {
      throw ApiError.fromResponse(408, { detail: 'Request timed out after ' + timeoutMs + 'ms' });
    }
    throw ApiError.fromResponse(500, {
      detail: err?.message || 'Network request failed. Is the backend server running?',
    });
  }
}
