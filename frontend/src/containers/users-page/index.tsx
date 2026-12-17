'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { FaRegEdit } from 'react-icons/fa';
import { AppShell } from '../../components/AppShell';
import { Table, Column } from '../../components/Table';
import { Badge } from '../../components/Badge';
import { Button } from '../../components/Button';
import { Input } from '../../components/Input';
import { Select } from '../../components/Select';
import { Modal } from '../../components/Modal';
import { authService } from '../../services/auth/auth.service';
import { useUsersPage } from './hooks/useUsersPage';
import { CreateUserPayload, UpdateUserPayload, User } from '../../types/user.types';
import { formatDate } from '../assets-page/utils/asset-filters';

export function UsersPageContainer() {
  const router = useRouter();
  const [isAuthorized, setIsAuthorized] = useState<boolean | null>(null);
  const [currentUserId, setCurrentUserId] = useState<string | null>(null);

  useEffect(() => {
    const sessionUser = authService.getCurrentSessionUser();
    if (sessionUser) {
      if (sessionUser.role !== 'ADMIN') {
        router.replace('/dashboard');
        return;
      }
      setIsAuthorized(true);
      setCurrentUserId(sessionUser.id);
    } else {
      authService
        .getCurrentUser()
        .then((u) => {
          if (u.role !== 'ADMIN') {
            router.replace('/dashboard');
          } else {
            setIsAuthorized(true);
            setCurrentUserId(u.id);
          }
        })
        .catch(() => {
          router.replace('/login');
        });
    }
  }, [router]);

  const {
    users,
    roles,
    loading,
    actionLoading,
    error,
    setError,
    isCreateOpen,
    isEditOpen,
    activeUser,
    setIsCreateOpen,
    setIsEditOpen,
    setActiveUser,
    handleCreateUser,
    handleUpdateUser,
  } = useUsersPage();

  const [searchQuery, setSearchQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  const [createData, setCreateData] = useState<Partial<CreateUserPayload>>({
    email: '',
    password: '',
    firstName: '',
    lastName: '',
    roleId: roles[0]?.id || '',
    status: 'ACTIVE',
  });

  const [editData, setEditData] = useState<UpdateUserPayload>({});

  const columns: Column<User>[] = [
    {
      key: 'name',
      header: 'User Name',
      render: (u) => (
        <div>
          <div style={{ fontWeight: 600, color: 'var(--text-primary)' }}>
            {u.firstName || u.lastName ? `${u.firstName || ''} ${u.lastName || ''}`.trim() : 'Unnamed User'}
          </div>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{u.email}</div>
        </div>
      ),
    },
    {
      key: 'role',
      header: 'System Role',
      render: (u) => {
        const norm = (u.role?.name || '').toUpperCase();
        let bg = 'rgba(100, 116, 139, 0.1)';
        let border = '1px solid rgba(100, 116, 139, 0.3)';
        let color = '#475569';

        if (norm.includes('ADMIN')) {
          bg = 'rgba(124, 58, 237, 0.1)';
          border = '1px solid rgba(124, 58, 237, 0.35)';
          color = '#7c3aed';
        } else if (norm.includes('MANAGER')) {
          bg = 'rgba(14, 165, 233, 0.1)';
          border = '1px solid rgba(14, 165, 233, 0.35)';
          color = '#0284c7';
        } else if (norm.includes('EMPLOYEE')) {
          bg = 'rgba(16, 185, 129, 0.1)';
          border = '1px solid rgba(16, 185, 129, 0.35)';
          color = '#059669';
        }

        return (
          <span
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: '135px',
              minWidth: '135px',
              padding: '0.32rem 0.75rem',
              borderRadius: '9999px',
              background: bg,
              border: border,
              fontSize: '11px',
              fontWeight: 700,
              letterSpacing: '0.03em',
              color: color,
              textTransform: 'uppercase',
              whiteSpace: 'nowrap',
              lineHeight: 1.2,
              boxSizing: 'border-box',
              boxShadow: '0 1px 2px rgba(15, 23, 42, 0.04)',
            }}
          >
            {u.role?.name?.replace(/_/g, ' ') || 'User'}
          </span>
        );
      },
    },
    {
      key: 'status',
      header: 'Account Status',
      render: (u) => <Badge variant={u.status}>{u.status}</Badge>,
    },
    {
      key: 'createdAt',
      header: 'Registered',
      render: (u) => <span style={{ fontSize: '0.8125rem' }}>{formatDate(u.createdAt)}</span>,
    },
    {
      key: 'actions',
      header: 'Actions',
      align: 'right',
      width: '100px',
      render: (u) => (
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end' }}>
          <button
            onClick={() => {
              setActiveUser(u);
              setEditData({
                firstName: u.firstName || '',
                lastName: u.lastName || '',
                roleId: u.roleId,
                status: u.status,
              });
              setIsEditOpen(true);
            }}
            title="Edit User Account"
            style={{
              background: 'none',
              border: 'none',
              cursor: 'pointer',
              padding: '6px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#475569',
              transition: 'transform 0.2s ease, color 0.2s ease',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = 'scale(1.25)';
              e.currentTarget.style.color = '#059669';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = 'scale(1)';
              e.currentTarget.style.color = '#475569';
            }}
          >
            <FaRegEdit size={18} />
          </button>
        </div>
      ),
    },
  ];

  const roleOptions = roles.map((r) => ({ value: r.id, label: r.name }));

  const filteredUsers = users.filter((u) => {
    if (roleFilter && u.roleId !== roleFilter) return false;
    if (statusFilter && u.status !== statusFilter) return false;
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase().trim();
    const fullName = `${u.firstName || ''} ${u.lastName || ''}`.toLowerCase();
    const email = (u.email || '').toLowerCase();
    const roleName = (u.role?.name || '').toLowerCase();
    return fullName.includes(q) || email.includes(q) || roleName.includes(q);
  });

  if (!isAuthorized) {
    return null;
  }

  return (
    <AppShell
      title="User Accounts & Access"
      description="Manage administrative operators, authentication profiles, and role assignments."
      actions={
        <Button
          variant="primary"
          onClick={() => {
            setCreateData({
              email: '',
              password: '',
              firstName: '',
              lastName: '',
              roleId: roles[0]?.id || '',
              status: 'ACTIVE',
            });
            setIsCreateOpen(true);
          }}
          icon={
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <line x1="12" y1="5" x2="12" y2="19" />
              <line x1="5" y1="12" x2="19" y2="12" />
            </svg>
          }
        >
          Add System User
        </Button>
      }
    >
      {error && !isCreateOpen && !isEditOpen && (
        <div
          style={{
            padding: '1rem',
            borderRadius: 'var(--radius-md)',
            background: 'var(--danger-bg)',
            border: '1px solid var(--danger-border)',
            color: 'var(--danger)',
            marginBottom: '1.25rem',
            fontSize: '0.875rem',
          }}
        >
          {error}
        </div>
      )}

      {/* Search & Filter Toolbar */}
      <div
        className="card"
        style={{
          padding: '0.85rem 1.25rem',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '0.75rem',
          marginBottom: '1.25rem',
        }}
      >
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem', alignItems: 'center', flex: 1 }}>
          <div style={{ position: 'relative', flex: '1 1 260px', minWidth: '220px' }}>
            <input
              type="text"
              className="input-field"
              placeholder="Search by user name, email, or role..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              style={{ paddingRight: searchQuery ? '36px' : '12px' }}
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                style={{
                  position: 'absolute',
                  right: '10px',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  background: 'none',
                  border: 'none',
                  color: 'var(--text-muted)',
                  cursor: 'pointer',
                  fontSize: '16px',
                }}
              >
                ×
              </button>
            )}
          </div>

          <div style={{ width: '160px' }}>
            <select
              className="input-field"
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
              style={{ padding: '6px 12px', fontSize: '13px' }}
            >
              <option value="">All Roles</option>
              {roles.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.name.replace(/_/g, ' ')}
                </option>
              ))}
            </select>
          </div>

          <div style={{ width: '150px' }}>
            <select
              className="input-field"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              style={{ padding: '6px 12px', fontSize: '13px' }}
            >
              <option value="">All Statuses</option>
              <option value="ACTIVE">Active</option>
              <option value="INACTIVE">Inactive</option>
            </select>
          </div>

          {(searchQuery || roleFilter || statusFilter) && (
            <button
              onClick={() => {
                setSearchQuery('');
                setRoleFilter('');
                setStatusFilter('');
              }}
              className="btn btn-ghost btn-sm"
              style={{ color: 'var(--text-muted)', fontSize: '12px' }}
            >
              Clear
            </button>
          )}
        </div>
      </div>

      <Table
        columns={columns}
        data={filteredUsers}
        keyExtractor={(item) => item.id}
        isLoading={loading}
        emptyMessage="No system users found"
      />

      {/* Create Modal */}
      <Modal
        isOpen={isCreateOpen}
        onClose={() => {
          setIsCreateOpen(false);
          setError(null);
        }}
        title="Create New System User"
        maxWidth="540px"
        error={isCreateOpen ? error : null}
        footer={
          <>
            <Button variant="ghost" onClick={() => setIsCreateOpen(false)} disabled={actionLoading}>
              Cancel
            </Button>
            <Button
              variant="primary"
              onClick={() => handleCreateUser(createData as CreateUserPayload)}
              isLoading={actionLoading}
              disabled={!createData.email || !createData.password || !createData.roleId}
            >
              Create Account
            </Button>
          </>
        }
      >
        <Input
          label="Email Address"
          type="email"
          required
          placeholder="operator@assetflow.com"
          value={createData.email}
          onChange={(e) => setCreateData({ ...createData, email: e.target.value })}
        />
        <Input
          label="Initial Password"
          type="password"
          required
          placeholder="Strong password..."
          value={createData.password}
          onChange={(e) => setCreateData({ ...createData, password: e.target.value })}
        />
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0 1rem' }}>
          <Input
            label="First Name"
            value={createData.firstName || ''}
            onChange={(e) => setCreateData({ ...createData, firstName: e.target.value })}
          />
          <Input
            label="Last Name"
            value={createData.lastName || ''}
            onChange={(e) => setCreateData({ ...createData, lastName: e.target.value })}
          />
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0 1rem' }}>
          <Select
            label="Security Role"
            required
            options={roleOptions}
            value={createData.roleId || (roles[0]?.id ?? '')}
            onChange={(e) => setCreateData({ ...createData, roleId: e.target.value })}
          />
          <Select
            label="Status"
            options={[
              { value: 'ACTIVE', label: 'Active' },
              { value: 'INACTIVE', label: 'Inactive' },
            ]}
            value={createData.status || 'ACTIVE'}
            onChange={(e) => setCreateData({ ...createData, status: e.target.value })}
          />
        </div>
      </Modal>

      {/* Edit Modal */}
      <Modal
        isOpen={isEditOpen}
        onClose={() => {
          setIsEditOpen(false);
          setError(null);
        }}
        title={`Edit User: ${activeUser?.email || ''}`}
        maxWidth="540px"
        error={isEditOpen ? error : null}
        footer={
          <>
            <Button variant="ghost" onClick={() => setIsEditOpen(false)} disabled={actionLoading}>
              Cancel
            </Button>
            <Button
              variant="primary"
              onClick={() => activeUser && handleUpdateUser(activeUser.id, editData)}
              isLoading={actionLoading}
            >
              Update Account
            </Button>
          </>
        }
      >
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0 1rem' }}>
          <Input
            label="First Name"
            value={editData.firstName || ''}
            onChange={(e) => setEditData({ ...editData, firstName: e.target.value })}
          />
          <Input
            label="Last Name"
            value={editData.lastName || ''}
            onChange={(e) => setEditData({ ...editData, lastName: e.target.value })}
          />
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0 1rem' }}>
          <Select
            label="Security Role"
            options={roleOptions}
            value={editData.roleId || ''}
            onChange={(e) => setEditData({ ...editData, roleId: e.target.value })}
          />
          <div>
            <Select
              label="Status"
              options={[
                { value: 'ACTIVE', label: 'Active' },
                { value: 'INACTIVE', label: 'Inactive' },
              ]}
              value={editData.status || 'ACTIVE'}
              onChange={(e) => setEditData({ ...editData, status: e.target.value })}
              disabled={!!(currentUserId && activeUser && currentUserId === activeUser.id)}
            />
            {currentUserId && activeUser && currentUserId === activeUser.id && (
              <div
                style={{
                  fontSize: '11px',
                  color: '#d97706',
                  marginTop: '0.35rem',
                  fontWeight: 500,
                }}
              >
                You cannot change your own account status. Another admin must do this.
              </div>
            )}
          </div>
        </div>
      </Modal>
    </AppShell>
  );
}

export default UsersPageContainer;
