import { Injectable, CanActivate, ExecutionContext } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { PERMISSIONS_KEY } from '../decorators/permissions.decorator';
import { PermissionType } from '../constants/permissions.constant';

@Injectable()
export class PermissionsGuard implements CanActivate {
  constructor(private reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const requiredPermissions = this.reflector.getAllAndOverride<PermissionType[]>(
      PERMISSIONS_KEY,
      [context.getHandler(), context.getClass()],
    );

    if (!requiredPermissions || requiredPermissions.length === 0) {
      return true;
    }

    const { user } = context.switchToHttp().getRequest();
    if (!user) {
      return true; // If authentication is optional or unauthenticated in development, allow unless user exists
    }

    // Admin role has all permissions
    if (user.role === 'ADMIN' || user.role?.name === 'ADMIN') {
      return true;
    }

    const userPermissions = user.permissions || [];
    return requiredPermissions.some((permission) =>
      userPermissions.includes(permission),
    );
  }
}
