import { apiClient } from '../../libs/api/api-client';
import { API_CONFIG } from '../../config/api.config';
import { CreateUserPayload, UpdateUserPayload, User } from '../../types/user.types';

export const usersService = {
  async getUsers(): Promise<User[]> {
    return apiClient.get<User[]>(API_CONFIG.endpoints.users.base);
  },

  async getUserById(id: string): Promise<User> {
    return apiClient.get<User>(API_CONFIG.endpoints.users.byId(id));
  },

  async createUser(payload: CreateUserPayload): Promise<User> {
    return apiClient.post<User>(API_CONFIG.endpoints.users.base, payload);
  },

  async updateUser(id: string, payload: UpdateUserPayload): Promise<User> {
    return apiClient.patch<User>(API_CONFIG.endpoints.users.byId(id), payload);
  },
};
