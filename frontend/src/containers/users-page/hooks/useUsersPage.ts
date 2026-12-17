'use client';

import { useState, useEffect, useCallback } from 'react';
import { usersService } from '../../../services/users/users.service';
import { rolesService } from '../../../services/roles/roles.service';
import { CreateUserPayload, UpdateUserPayload, User } from '../../../types/user.types';
import { Role } from '../../../types/role.types';

export function useUsersPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [roles, setRoles] = useState<Role[]>([]);
  const [loading, setLoading] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [activeUser, setActiveUser] = useState<User | null>(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [usersRes, rolesRes] = await Promise.all([
        usersService.getUsers(),
        rolesService.getRoles(),
      ]);
      setUsers(usersRes);
      setRoles(rolesRes);
    } catch (err: any) {
      setError(err?.message || 'Failed to load user credentials and roles');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleCreateUser = async (payload: CreateUserPayload) => {
    setActionLoading(true);
    setError(null);
    try {
      await usersService.createUser(payload);
      setIsCreateOpen(false);
      await loadData();
      return true;
    } catch (err: any) {
      setError(err?.message || 'Failed to create user');
      return false;
    } finally {
      setActionLoading(false);
    }
  };

  const handleUpdateUser = async (id: string, payload: UpdateUserPayload) => {
    setActionLoading(true);
    setError(null);
    try {
      await usersService.updateUser(id, payload);
      setIsEditOpen(false);
      setActiveUser(null);
      await loadData();
      return true;
    } catch (err: any) {
      setError(err?.message || 'Failed to update user');
      return false;
    } finally {
      setActionLoading(false);
    }
  };

  return {
    users,
    roles,
    loading,
    actionLoading,
    error,
    isCreateOpen,
    isEditOpen,
    activeUser,
    setIsCreateOpen,
    setIsEditOpen,
    setActiveUser,
    handleCreateUser,
    handleUpdateUser,
    setError,
    reload: loadData,
  };
}
