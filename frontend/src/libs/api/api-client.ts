import { httpTransport, HttpRequestOptions } from './http-transport';

export const apiClient = {
  get<T>(endpoint: string, options?: HttpRequestOptions): Promise<T> {
    return httpTransport<T>(endpoint, {
      ...options,
      method: 'GET',
    });
  },

  post<T>(endpoint: string, body?: any, options?: HttpRequestOptions): Promise<T> {
    return httpTransport<T>(endpoint, {
      ...options,
      method: 'POST',
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  },

  patch<T>(endpoint: string, body?: any, options?: HttpRequestOptions): Promise<T> {
    return httpTransport<T>(endpoint, {
      ...options,
      method: 'PATCH',
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  },

  put<T>(endpoint: string, body?: any, options?: HttpRequestOptions): Promise<T> {
    return httpTransport<T>(endpoint, {
      ...options,
      method: 'PUT',
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  },

  delete<T>(endpoint: string, options?: HttpRequestOptions): Promise<T> {
    return httpTransport<T>(endpoint, {
      ...options,
      method: 'DELETE',
    });
  },
};
