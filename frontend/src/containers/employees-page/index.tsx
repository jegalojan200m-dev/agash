'use client';

import React, { useState, useEffect } from 'react';
import { FaRegEdit } from 'react-icons/fa';
import { AppShell } from '../../components/AppShell';
import { Table, Column } from '../../components/Table';
import { Badge } from '../../components/Badge';
import { Button } from '../../components/Button';
import { Input } from '../../components/Input';
import { Select } from '../../components/Select';
import { Modal } from '../../components/Modal';
import { Pagination } from '../../components/Pagination';
import { authService } from '../../services/auth/auth.service';
import { useEmployeesPage } from './hooks/useEmployeesPage';
import { CreateEmployeePayload, Employee, UpdateEmployeePayload } from '../../types/employee.types';

export function EmployeesPageContainer() {
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    const user = authService.getCurrentSessionUser();
    setIsAdmin(user?.role === 'ADMIN');
  }, []);

  const {
    employees,
    loading,
    actionLoading,
    error,
    page,
    totalPages,
    total,
    limit,
    search,
    status,
    isCreateOpen,
    isEditOpen,
    activeEmployee,
    setPage,
    setSearch,
    setStatus,
    setIsCreateOpen,
    setIsEditOpen,
    setActiveEmployee,
    handleCreateEmployee,
    handleUpdateEmployee,
    setError,
  } = useEmployeesPage();

  const [createData, setCreateData] = useState<Partial<CreateEmployeePayload>>({
    employeeCode: '',
    firstName: '',
    lastName: '',
    email: '',
    department: '',
    designation: '',
    status: 'ACTIVE',
  });

  const [editData, setEditData] = useState<UpdateEmployeePayload>({});

  const columns: Column<Employee>[] = [
    {
      key: 'index',
      header: '#',
      width: '55px',
      render: (emp) => {
        const num = emp.employeeCode?.replace(/\D/g, '');
        return (
          <span
            style={{
              fontFamily: 'var(--font-mono)',
              fontSize: '11px',
              fontWeight: 600,
              color: 'var(--text-muted)',
            }}
          >
            {num ? `#${parseInt(num, 10)}` : '—'}
          </span>
        );
      },
    },
    {
      key: 'employeeCode',
      header: 'Emp No.',
      width: '125px',
      render: (emp) => (
        <span
          style={{
            fontFamily: 'var(--font-mono)',
            fontSize: '12px',
            fontWeight: 700,
            color: 'var(--primary)',
            background: '#ecfdf5',
            padding: '3px 8px',
            borderRadius: '6px',
            border: '1px solid rgba(16, 185, 129, 0.2)',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '4px',
          }}
        >
          {emp.employeeCode}
        </span>
      ),
    },
    {
      key: 'fullName',
      header: 'Employee Name',
      render: (emp) => (
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <div
            style={{
              width: '34px',
              height: '34px',
              borderRadius: '50%',
              background: 'var(--primary-gradient)',
              color: '#ffffff',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontFamily: 'var(--font-headline)',
              fontWeight: 700,
              fontSize: '13px',
              flexShrink: 0,
            }}
          >
            {emp.firstName ? emp.firstName.charAt(0) : 'E'}
          </div>
          <div>
            <div style={{ fontWeight: 600, color: 'var(--text-primary)', fontSize: '13.5px' }}>
              {emp.firstName} {emp.lastName}
            </div>
            <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>{emp.email}</div>
          </div>
        </div>
      ),
    },
    {
      key: 'department',
      header: 'Department / Designation',
      render: (emp) => (
        <div>
          <div style={{ color: 'var(--text-primary)', fontWeight: 600, fontSize: '13px' }}>{emp.department || 'General'}</div>
          <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>{emp.designation || 'Staff'}</div>
        </div>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      width: '120px',
      render: (emp) => <Badge variant={emp.status}>{emp.status}</Badge>,
    },
    {
      key: 'actions',
      header: 'Actions',
      align: 'right',
      width: '120px',
      render: (emp) => (
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: '0.85rem' }}>
          <button
            onClick={() => {
              setActiveEmployee(emp);
              setEditData({
                firstName: emp.firstName,
                lastName: emp.lastName,
                email: emp.email,
                department: emp.department || '',
                designation: emp.designation || '',
                status: emp.status,
              });
              setIsEditOpen(true);
            }}
            title="Edit Employee"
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

  return (
    <AppShell
      title="Employee Directory"
      description="Manage personnel records, department assignments, and equipment custodians."
      actions={
        isAdmin ? (
          <Button
            variant="primary"
            onClick={() => {
              setCreateData({
                employeeCode: '',
                firstName: '',
                lastName: '',
                email: '',
                department: '',
                designation: '',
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
            Add Employee
          </Button>
        ) : undefined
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

      {/* Filter Toolbar */}
      <div
        className="card"
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          gap: '1rem',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginBottom: '1.25rem',
          padding: '0.85rem 1.25rem',
        }}
      >
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem', alignItems: 'center', flex: 1 }}>
          <div style={{ flex: '1 1 240px' }}>
            <Input
              placeholder="Search by code, name, email..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <div style={{ width: '180px' }}>
            <Select
              options={[
                { value: '', label: 'All Statuses' },
                { value: 'ACTIVE', label: 'Active' },
                { value: 'INACTIVE', label: 'Inactive' },
              ]}
              value={status}
              onChange={(e) => setStatus(e.target.value)}
            />
          </div>
          {(search || status) && (
            <button
              onClick={() => {
                setSearch('');
                setStatus('');
              }}
              className="btn btn-ghost btn-sm"
              style={{ color: 'var(--text-muted)', fontSize: '12px' }}
            >
              Clear
            </button>
          )}
        </div>
      </div>

      {/* Table */}
      <Table
        columns={columns}
        data={employees}
        keyExtractor={(item) => item.id}
        isLoading={loading}
        emptyMessage="No employees found"
      />

      <Pagination
        page={page}
        totalPages={totalPages}
        totalItems={total}
        limit={limit}
        onPageChange={setPage}
      />

      {/* Create Employee Modal */}
      <Modal
        isOpen={isCreateOpen}
        onClose={() => {
          setIsCreateOpen(false);
          setError(null);
        }}
        title="Add New Employee"
        maxWidth="600px"
        error={isCreateOpen ? error : null}
        footer={
          <>
            <Button variant="ghost" onClick={() => setIsCreateOpen(false)} disabled={actionLoading}>
              Cancel
            </Button>
            <Button
              variant="primary"
              onClick={() => handleCreateEmployee(createData as CreateEmployeePayload)}
              isLoading={actionLoading}
              disabled={
                !createData.employeeCode?.trim() ||
                !createData.firstName?.trim() ||
                !createData.lastName?.trim() ||
                !createData.email?.trim() ||
                !createData.department?.trim() ||
                !createData.designation?.trim()
              }
            >
              Save Employee
            </Button>
          </>
        }
      >
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0 1rem' }}>
          <Input
            label="Employee Code"
            required
            placeholder="e.g. EMP-008"
            value={createData.employeeCode}
            onChange={(e) => setCreateData({ ...createData, employeeCode: e.target.value })}
          />
          <Input
            label="Email Address"
            type="email"
            required
            placeholder="john.doe@company.com"
            value={createData.email}
            onChange={(e) => setCreateData({ ...createData, email: e.target.value })}
          />
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0 1rem' }}>
          <Input
            label="First Name"
            required
            placeholder="John"
            value={createData.firstName}
            onChange={(e) => setCreateData({ ...createData, firstName: e.target.value })}
          />
          <Input
            label="Last Name"
            required
            placeholder="Doe"
            value={createData.lastName}
            onChange={(e) => setCreateData({ ...createData, lastName: e.target.value })}
          />
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0 1rem' }}>
          <Input
            label="Department"
            required
            placeholder="Engineering, Sales, HR..."
            value={createData.department || ''}
            onChange={(e) => setCreateData({ ...createData, department: e.target.value })}
          />
          <Input
            label="Designation / Title"
            required
            placeholder="Senior Software Engineer"
            value={createData.designation || ''}
            onChange={(e) => setCreateData({ ...createData, designation: e.target.value })}
          />
        </div>
      </Modal>

      {/* Edit Employee Modal */}
      <Modal
        isOpen={isEditOpen}
        onClose={() => {
          setIsEditOpen(false);
          setError(null);
        }}
        title={`Edit Employee: ${activeEmployee?.employeeCode || ''}`}
        maxWidth="600px"
        error={isEditOpen ? error : null}
        footer={
          <>
            <Button variant="ghost" onClick={() => setIsEditOpen(false)} disabled={actionLoading}>
              Cancel
            </Button>
            <Button
              variant="primary"
              onClick={() => activeEmployee && handleUpdateEmployee(activeEmployee.id, editData)}
              isLoading={actionLoading}
            >
              Update Record
            </Button>
          </>
        }
      >
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0 1rem' }}>
          <Input
            label="First Name"
            required
            value={editData.firstName || ''}
            onChange={(e) => setEditData({ ...editData, firstName: e.target.value })}
          />
          <Input
            label="Last Name"
            required
            value={editData.lastName || ''}
            onChange={(e) => setEditData({ ...editData, lastName: e.target.value })}
          />
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0 1rem' }}>
          <Input
            label="Department"
            value={editData.department || ''}
            onChange={(e) => setEditData({ ...editData, department: e.target.value })}
          />
          <Input
            label="Designation"
            value={editData.designation || ''}
            onChange={(e) => setEditData({ ...editData, designation: e.target.value })}
          />
        </div>
        <Select
          label="Status"
          options={[
            { value: 'ACTIVE', label: 'Active' },
            { value: 'INACTIVE', label: 'Inactive' },
          ]}
          value={editData.status || 'ACTIVE'}
          onChange={(e) => setEditData({ ...editData, status: e.target.value as any })}
        />
      </Modal>
    </AppShell>
  );
}

export default EmployeesPageContainer;
