import { apiClient } from '../../libs/api/api-client';
import { API_CONFIG } from '../../config/api.config';
import {
  CreateEmployeePayload,
  Employee,
  EmployeeQuery,
  PaginatedEmployees,
  UpdateEmployeePayload,
} from '../../types/employee.types';

export const employeesService = {
  async getEmployees(query?: EmployeeQuery): Promise<PaginatedEmployees> {
    return apiClient.get<PaginatedEmployees>(API_CONFIG.endpoints.employees.base, {
      params: query as any,
    });
  },

  async getEmployeeById(id: string): Promise<Employee> {
    return apiClient.get<Employee>(API_CONFIG.endpoints.employees.byId(id));
  },

  async getMyProfile(email?: string): Promise<Employee> {
    return apiClient.get<Employee>(`${API_CONFIG.endpoints.employees.base}/profile/me`, {
      params: email ? { email } : undefined,
    });
  },

  async createEmployee(payload: CreateEmployeePayload): Promise<Employee> {
    return apiClient.post<Employee>(API_CONFIG.endpoints.employees.base, payload);
  },

  async updateEmployee(id: string, payload: UpdateEmployeePayload): Promise<Employee> {
    return apiClient.patch<Employee>(API_CONFIG.endpoints.employees.byId(id), payload);
  },

  async deleteEmployee(id: string): Promise<{ success: boolean; message?: string }> {
    return apiClient.delete<{ success: boolean; message?: string }>(
      API_CONFIG.endpoints.employees.byId(id),
    );
  },
};
