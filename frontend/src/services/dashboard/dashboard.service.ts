import { apiClient } from '../../libs/api/api-client';
import { API_CONFIG } from '../../config/api.config';
import { DashboardData } from '../../types/dashboard.types';

export const dashboardService = {
  async getSummary(): Promise<DashboardData> {
    return apiClient.get<DashboardData>(API_CONFIG.endpoints.dashboard.summary);
  },
};
