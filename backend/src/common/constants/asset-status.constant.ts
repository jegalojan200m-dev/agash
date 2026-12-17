export const AssetStatus = {
  AVAILABLE: 'AVAILABLE',
  ASSIGNED: 'ASSIGNED',
  DAMAGED: 'DAMAGED',
  UNDER_REPAIR: 'UNDER_REPAIR',
  LOST: 'LOST',
  RETIRED: 'RETIRED',
} as const;

export type AssetStatusType = (typeof AssetStatus)[keyof typeof AssetStatus];

export const AssetCondition = {
  NEW: 'NEW',
  GOOD: 'GOOD',
  FAIR: 'FAIR',
  DAMAGED: 'DAMAGED',
} as const;

export type AssetConditionType = (typeof AssetCondition)[keyof typeof AssetCondition];

export const EmployeeStatus = {
  ACTIVE: 'ACTIVE',
  INACTIVE: 'INACTIVE',
} as const;

export type EmployeeStatusType = (typeof EmployeeStatus)[keyof typeof EmployeeStatus];

export const AssignmentStatus = {
  ACTIVE: 'ACTIVE',
  RETURNED: 'RETURNED',
} as const;

export type AssignmentStatusType = (typeof AssignmentStatus)[keyof typeof AssignmentStatus];
