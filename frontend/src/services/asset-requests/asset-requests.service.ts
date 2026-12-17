import { apiClient } from '../../libs/api/api-client';
import { API_CONFIG } from '../../config/api.config';
import {
  AssetRequest,
  CreateAssetRequestPayload,
  ResolveRequestPayload,
} from '../../types/asset-request.types';

export const assetRequestsService = {
  async createRequest(payload: CreateAssetRequestPayload): Promise<AssetRequest> {
    return apiClient.post<AssetRequest>(API_CONFIG.endpoints.assetRequests.base, payload);
  },

  async getMyRequests(email?: string): Promise<AssetRequest[]> {
    return apiClient.get<AssetRequest[]>(API_CONFIG.endpoints.assetRequests.myRequests, {
      params: email ? { email } : undefined,
    });
  },

  async getAllRequests(query?: {
    status?: string;
    type?: string;
    employeeId?: string;
  }): Promise<AssetRequest[]> {
    return apiClient.get<AssetRequest[]>(API_CONFIG.endpoints.assetRequests.base, {
      params: query as any,
    });
  },

  async resolveRequest(id: string, payload: ResolveRequestPayload): Promise<AssetRequest> {
    return apiClient.patch<AssetRequest>(API_CONFIG.endpoints.assetRequests.resolve(id), payload);
  },
};
