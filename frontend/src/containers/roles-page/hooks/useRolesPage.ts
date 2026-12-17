'use client';

import { useState, useEffect, useCallback } from 'react';
import { rolesService } from '../../../services/roles/roles.service';
import { CreateRolePayload, Role } from '../../../types/role.types';

export function useRolesPage() {
  const [roles, setRoles] = useState<Role[]>([]);
  const [loading, setLoading] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [isCreateOpen, setIsCreateOpen] = useState(false);

  const loadRoles = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await rolesService.getRoles();
      setRoles(data);
    } catch (err: any) {
      setError(err?.message || 'Failed to load system roles');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadRoles();
  }, [loadRoles]);

  const handleCreateRole = async (payload: CreateRolePayload) => {
    setActionLoading(true);
    setError(null);
    try {
      await rolesService.createRole(payload);
      setIsCreateOpen(false);
      await loadRoles();
      return true;
    } catch (err: any) {
      setError(err?.message || 'Failed to create role');
      return false;
    } finally {
      setActionLoading(false);
    }
  };

  return {
    roles,
    loading,
    actionLoading,
    error,
    isCreateOpen,
    setIsCreateOpen,
    handleCreateRole,
    reload: loadRoles,
  };
}
