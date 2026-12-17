import { Asset, AssetCondition } from './asset.types';
import { Employee } from './employee.types';

export type AssignmentStatus = 'ACTIVE' | 'RETURNED';

export interface AssetAssignment {
  id: string;
  assetId: string;
  employeeId: string;
  assignedAt: string;
  returnedAt?: string | null;
  assignedById?: string | null;
  returnCondition?: AssetCondition | null;
  notes?: string | null;
  status: AssignmentStatus;
  createdAt: string;
  updatedAt: string;
  asset?: Asset;
  employee?: Employee;
  assignedBy?: {
    id: string;
    email: string;
    firstName?: string | null;
    lastName?: string | null;
  };
}

export interface CreateAssignmentPayload {
  assetId: string;
  employeeId: string;
  assignedAt?: string;
  notes?: string;
}

export interface CreateReturnPayload {
  assignmentId: string;
  condition: AssetCondition;
  returnedAt?: string;
  notes?: string;
}

export interface AssignmentQuery {
  page?: number;
  limit?: number;
  status?: AssignmentStatus;
  assetId?: string;
  employeeId?: string;
  search?: string;
}

export interface PaginatedAssignments {
  items: AssetAssignment[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}
