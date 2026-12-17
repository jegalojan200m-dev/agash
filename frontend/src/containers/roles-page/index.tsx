'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { AppShell } from '../../components/AppShell';
import { Table, Column } from '../../components/Table';
import { Button } from '../../components/Button';
import { Input } from '../../components/Input';
import { Modal } from '../../components/Modal';
import { authService } from '../../services/auth/auth.service';
import { useRolesPage } from './hooks/useRolesPage';
import { Role } from '../../types/role.types';
import { formatDate } from '../assets-page/utils/asset-filters';

export function RolesPageContainer() {
  const router = useRouter();
  const [isAuthorized, setIsAuthorized] = useState<boolean | null>(null);

  useEffect(() => {
    const sessionUser = authService.getCurrentSessionUser();
    if (sessionUser) {
      if (sessionUser.role !== 'ADMIN') {
        router.replace('/dashboard');
        return;
      }
      setIsAuthorized(true);
    } else {
      authService
        .getCurrentUser()
        .then((u) => {
          if (u.role !== 'ADMIN') {
            router.replace('/dashboard');
          } else {
            setIsAuthorized(true);
          }
        })
        .catch(() => {
          router.replace('/login');
        });
    }
  }, [router]);

  const { roles, loading, actionLoading, error, isCreateOpen, setIsCreateOpen, handleCreateRole } =
    useRolesPage();

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');

  const columns: Column<Role>[] = [
    {
      key: 'name',
      header: 'Role Name',
      render: (r) => (
        <span
          style={{
            fontFamily: 'var(--font-mono)',
            fontWeight: 700,
            fontSize: '0.875rem',
            color: 'var(--primary)',
          }}
        >
          {r.name}
        </span>
      ),
    },
    {
      key: 'description',
      header: 'Permission Scope & Description',
      render: (r) => <span style={{ color: 'var(--text-secondary)' }}>{r.description || '—'}</span>,
    },
    {
      key: 'usersCount',
      header: 'Assigned Users',
      width: '160px',
      render: (r) => (
        <span
          style={{
            padding: '0.25rem 0.625rem',
            borderRadius: 'var(--radius-full)',
            background: 'var(--bg-surface-elevated)',
            border: '1px solid var(--border-subtle)',
            fontSize: '0.8125rem',
            fontWeight: 600,
            color: 'var(--text-primary)',
          }}
        >
          {r._count?.users ?? 0} operators
        </span>
      ),
    },
    {
      key: 'createdAt',
      header: 'Created Date',
      width: '160px',
      render: (r) => <span style={{ fontSize: '0.8125rem' }}>{formatDate(r.createdAt)}</span>,
    },
  ];

  if (!isAuthorized) {
    return null;
  }

  return (
    <AppShell
      title="Security & RBAC Roles"
      description="Manage role-based access control policies, permission groupings, and security tiers."
      actions={
        <Button
          variant="primary"
          onClick={() => {
            setName('');
            setDescription('');
            setIsCreateOpen(true);
          }}
          icon={
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <line x1="12" y1="5" x2="12" y2="19" />
              <line x1="5" y1="12" x2="19" y2="12" />
            </svg>
          }
        >
          Create Role
        </Button>
      }
    >
      {error && (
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

      <Table
        columns={columns}
        data={roles}
        keyExtractor={(item) => item.id}
        isLoading={loading}
        emptyMessage="No security roles defined"
      />

      {/* Create Modal */}
      <Modal
        isOpen={isCreateOpen}
        onClose={() => setIsCreateOpen(false)}
        title="Define New Security Role"
        maxWidth="480px"
        footer={
          <>
            <Button variant="ghost" onClick={() => setIsCreateOpen(false)} disabled={actionLoading}>
              Cancel
            </Button>
            <Button
              variant="primary"
              onClick={() => handleCreateRole({ name: name.trim(), description: description.trim() || undefined })}
              isLoading={actionLoading}
              disabled={!name.trim()}
            >
              Save Role
            </Button>
          </>
        }
      >
        <Input
          label="Role Identifier / Name"
          required
          placeholder="e.g. AUDITOR, SUPPORT_TECH"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
        <div className="form-group">
          <label className="form-label">Scope Description</label>
          <textarea
            className="input-field"
            rows={3}
            placeholder="Authorized duties, privilege boundaries..."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
        </div>
      </Modal>
    </AppShell>
  );
}

export default RolesPageContainer;
