import { apiClient } from '../../libs/api/api-client';
import { API_CONFIG } from '../../config/api.config';
import { CreateRolePayload, Role } from '../../types/role.types';

export const rolesService = {
  async getRoles(): Promise<Role[]> {
    return apiClient.get<Role[]>(API_CONFIG.endpoints.roles.base);
  },

  async getRoleById(id: string): Promise<Role> {
    return apiClient.get<Role>(API_CONFIG.endpoints.roles.byId(id));
  },

  async createRole(payload: CreateRolePayload): Promise<Role> {
    return apiClient.post<Role>(API_CONFIG.endpoints.roles.base, payload);
  },
};
