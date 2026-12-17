import { apiClient } from '../../libs/api/api-client';
import { API_CONFIG } from '../../config/api.config';
import {
  AssetAssignment,
  AssignmentQuery,
  CreateAssignmentPayload,
  PaginatedAssignments,
} from '../../types/assignment.types';

export const assignmentsService = {
  async getAssignments(query?: AssignmentQuery): Promise<PaginatedAssignments> {
    return apiClient.get<PaginatedAssignments>(API_CONFIG.endpoints.assignments.base, {
      params: query as any,
    });
  },

  async getAssignmentById(id: string): Promise<AssetAssignment> {
    return apiClient.get<AssetAssignment>(API_CONFIG.endpoints.assignments.byId(id));
  },

  async createAssignment(payload: CreateAssignmentPayload): Promise<AssetAssignment> {
    return apiClient.post<AssetAssignment>(API_CONFIG.endpoints.assignments.base, payload);
  },
};
