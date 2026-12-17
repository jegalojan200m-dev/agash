export const Permissions = {
  ASSETS_CREATE: 'assets:create',
  ASSETS_READ: 'assets:read',
  ASSETS_UPDATE: 'assets:update',
  ASSETS_DELETE: 'assets:delete',

  CATEGORIES_MANAGE: 'categories:manage',
  EMPLOYEES_MANAGE: 'employees:manage',

  ASSIGNMENTS_CREATE: 'assignments:create',
  ASSIGNMENTS_READ: 'assignments:read',

  RETURNS_CREATE: 'returns:create',

  AUDIT_READ: 'audit:read',
  USERS_MANAGE: 'users:manage',
} as const;

export type PermissionType = (typeof Permissions)[keyof typeof Permissions];
