import { Employee } from './employee.types';
import { Asset } from './asset.types';
import { AssetCategory } from './category.types';

export type RequestType = 'NEW_ASSET' | 'DAMAGED_REPORT' | 'LOST_REPORT';
export type RequestStatus = 'PENDING' | 'APPROVED' | 'REJECTED' | 'RESOLVED';

export interface AssetRequest {
  id: string;
  type: RequestType;
  employeeId: string;
  employee?: Employee;
  categoryId?: string | null;
  category?: AssetCategory | null;
  assetId?: string | null;
  asset?: Asset | null;
  reason: string;
  status: RequestStatus;
  adminNotes?: string | null;
  resolvedById?: string | null;
  resolvedBy?: {
    id?: string;
    firstName?: string;
    lastName?: string;
    email?: string;
  } | null;
  resolvedAt?: string | null;
  replacementAssetId?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface CreateAssetRequestPayload {
  type: RequestType;
  employeeId?: string;
  employeeEmail?: string;
  categoryId?: string;
  assetId?: string;
  reason: string;
}

export interface ResolveRequestPayload {
  action: 'APPROVE' | 'REJECT' | 'MARK_DAMAGED' | 'MARK_LOST' | 'SEND_REPAIR' | 'CLOSE';
  replacementAssetId?: string;
  adminNotes?: string;
}
