import { apiClient } from '../../libs/api/api-client';
import { API_CONFIG } from '../../config/api.config';
import { AssetAssignment, CreateReturnPayload } from '../../types/assignment.types';

export const returnsService = {
  async processReturn(payload: CreateReturnPayload): Promise<AssetAssignment> {
    return apiClient.post<AssetAssignment>(API_CONFIG.endpoints.returns.base, payload);
  },
};
