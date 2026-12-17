import { apiClient } from '../../libs/api/api-client';
import { API_CONFIG } from '../../config/api.config';
import {
  Asset,
  AssetHistoryItem,
  AssetQuery,
  CreateAssetPayload,
  PaginatedAssets,
  UpdateAssetPayload,
} from '../../types/asset.types';

export const assetsService = {
  async getAssets(query?: AssetQuery): Promise<PaginatedAssets> {
    return apiClient.get<PaginatedAssets>(API_CONFIG.endpoints.assets.base, {
      params: query as any,
    });
  },

  async getAssetById(id: string): Promise<Asset> {
    return apiClient.get<Asset>(API_CONFIG.endpoints.assets.byId(id));
  },

  async getAssetHistory(id: string): Promise<AssetHistoryItem[]> {
    return apiClient.get<AssetHistoryItem[]>(API_CONFIG.endpoints.assets.history(id));
  },

  async createAsset(payload: CreateAssetPayload): Promise<Asset> {
    return apiClient.post<Asset>(API_CONFIG.endpoints.assets.base, payload);
  },

  async updateAsset(id: string, payload: UpdateAssetPayload): Promise<Asset> {
    return apiClient.patch<Asset>(API_CONFIG.endpoints.assets.byId(id), payload);
  },

  async deleteAsset(id: string): Promise<{ success: boolean; message?: string }> {
    return apiClient.delete<{ success: boolean; message?: string }>(
      API_CONFIG.endpoints.assets.byId(id),
    );
  },
};
