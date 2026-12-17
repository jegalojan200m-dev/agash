export interface AssetResponse {
  id: string;
  assetCode: string;
  name: string;
  serialNumber?: string | null;
  brand?: string | null;
  model?: string | null;
  status: string;
  condition: string;
  purchaseDate?: Date | null;
  purchasePrice?: number | null;
  warrantyExpiryDate?: Date | null;
  notes?: string | null;
  createdAt: Date;
  updatedAt: Date;
  category: {
    id: string;
    name: string;
    description?: string | null;
  };
  currentAssignment?: {
    id: string;
    employeeId: string;
    assignedAt: Date;
    employee: {
      id: string;
      employeeCode: string;
      firstName: string;
      lastName: string;
      department: string;
    };
  } | null;
}
