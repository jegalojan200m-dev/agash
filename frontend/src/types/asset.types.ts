import { AssetCategory } from './category.types';
export type { AssetCategory };

export type AssetStatus =
  | 'AVAILABLE'
  | 'ASSIGNED'
  | 'DAMAGED'
  | 'UNDER_REPAIR'
  | 'LOST'
  | 'RETIRED';

export type AssetCondition = 'NEW' | 'GOOD' | 'FAIR' | 'DAMAGED';

export interface AssetHistoryItem {
  id: string;
  assetId: string;
  action: string;
  previousStatus?: AssetStatus | null;
  newStatus?: AssetStatus | null;
  performedById?: string | null;
  performedBy?: {
    id: string;
    email: string;
    firstName?: string | null;
    lastName?: string | null;
  } | null;
  description?: string | null;
  details?: string | null;
  asset?: Asset | null;
  createdAt: string;
}

export interface AssetAssignmentSummary {
  id: string;
  employeeId: string;
  assignedAt: string;
  returnedAt?: string | null;
  status: 'ACTIVE' | 'RETURNED';
  employee?: {
    id: string;
    employeeCode: string;
    firstName: string;
    lastName: string;
    email: string;
    department?: string;
    designation?: string;
  };
}

export interface Asset {
  id: string;
  assetCode: string;
  name: string;
  serialNumber?: string | null;
  brand?: string | null;
  model?: string | null;
  status: AssetStatus;
  condition: AssetCondition;
  categoryId: string;
  category?: AssetCategory;
  purchaseDate?: string | null;
  purchasePrice?: number | null;
  warrantyExpiryDate?: string | null;
  notes?: string | null;
  createdAt: string;
  updatedAt: string;
  currentAssignment?: AssetAssignmentSummary | null;
  assignments?: AssetAssignmentSummary[];
}

export interface CreateAssetPayload {
  assetCode: string;
  name: string;
  serialNumber?: string;
  brand?: string;
  model?: string;
  categoryId: string;
  status?: AssetStatus;
  condition?: AssetCondition;
  purchaseDate?: string;
  purchasePrice?: number;
  warrantyExpiryDate?: string;
  notes?: string;
}

export interface UpdateAssetPayload {
  assetCode?: string;
  name?: string;
  serialNumber?: string;
  brand?: string;
  model?: string;
  categoryId?: string;
  status?: AssetStatus;
  condition?: AssetCondition;
  purchaseDate?: string;
  purchasePrice?: number;
  warrantyExpiryDate?: string;
  notes?: string;
}

export interface AssetQuery {
  page?: number;
  limit?: number;
  search?: string;
  status?: AssetStatus;
  categoryId?: string;
  condition?: AssetCondition;
  employeeEmail?: string;
  employeeId?: string;
}

export interface AssetCounts {
  total: number;
  available: number;
  assigned: number;
  damaged: number;
  underRepair: number;
  damagedOrRepair: number;
}

export interface PaginatedAssets {
  items: Asset[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  counts?: AssetCounts;
}
