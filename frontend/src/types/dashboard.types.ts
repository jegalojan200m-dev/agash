import { AssetHistoryItem } from './asset.types';
import { AssetAssignment } from './assignment.types';

export interface DashboardSummary {
  totalAssets: number;
  availableAssets: number;
  assignedAssets: number;
  damagedAssets: number;
  underRepairAssets: number;
  lostAssets: number;
  retiredAssets: number;
  totalEmployees: number;
  activeEmployees: number;
  totalCategories: number;
  activeAssignments: number;
}

export interface AssetsByStatus {
  AVAILABLE: number;
  ASSIGNED: number;
  DAMAGED: number;
  UNDER_REPAIR: number;
  LOST: number;
  RETIRED: number;
}

export interface AssetsByCategoryItem {
  categoryId: string;
  categoryName: string;
  count: number;
}

export interface DashboardData {
  summary: DashboardSummary;
  assetsByStatus: AssetsByStatus;
  assetsByCategory: AssetsByCategoryItem[];
  recentAssignments: AssetAssignment[];
  recentActivity: AssetHistoryItem[];
}
