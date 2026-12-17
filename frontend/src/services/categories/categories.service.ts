import { apiClient } from '../../libs/api/api-client';
import { API_CONFIG } from '../../config/api.config';
import {
  AssetCategory,
  CreateCategoryPayload,
  UpdateCategoryPayload,
} from '../../types/category.types';

export const categoriesService = {
  async getCategories(): Promise<AssetCategory[]> {
    return apiClient.get<AssetCategory[]>(API_CONFIG.endpoints.categories.base);
  },

  async getCategoryById(id: string): Promise<AssetCategory> {
    return apiClient.get<AssetCategory>(API_CONFIG.endpoints.categories.byId(id));
  },

  async createCategory(payload: CreateCategoryPayload): Promise<AssetCategory> {
    return apiClient.post<AssetCategory>(API_CONFIG.endpoints.categories.base, payload);
  },

  async updateCategory(id: string, payload: UpdateCategoryPayload): Promise<AssetCategory> {
    return apiClient.patch<AssetCategory>(API_CONFIG.endpoints.categories.byId(id), payload);
  },

  async deleteCategory(id: string): Promise<{ success: boolean; message?: string }> {
    return apiClient.delete<{ success: boolean; message?: string }>(
      API_CONFIG.endpoints.categories.byId(id),
    );
  },
};
