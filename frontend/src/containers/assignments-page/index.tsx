'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { AppShell } from '../../components/AppShell';
import { Table, Column } from '../../components/Table';
import { Badge } from '../../components/Badge';
import { Button } from '../../components/Button';
import { Icon } from '../../components/Icon';
import { Select } from '../../components/Select';
import { Modal } from '../../components/Modal';
import { Pagination } from '../../components/Pagination';
import { useAssignmentsPage } from './hooks/useAssignmentsPage';
import { AssetAssignment } from '../../types/assignment.types';
import { AssetCondition } from '../../types/asset.types';
import { formatDate } from '../assets-page/utils/asset-filters';

export function AssignmentsPageContainer() {
  const {
    assignments,
    availableAssets,
    categories,
    employees,
    loading,
    actionLoading,
    error,
    page,
    totalPages,
    total,
    limit,
    statusFilter,
    search,
    setSearch,
    categoryId,
    setCategoryId,
    isAssignOpen,
    isReturnOpen,
    activeAssignment,
    setPage,
    setStatusFilter,
    setIsAssignOpen,
    setIsReturnOpen,
    setActiveAssignment,
    handleCreateAssignment,
    handleProcessReturn,
    setError,
  } = useAssignmentsPage();

  const [assetId, setAssetId] = useState('');
  const [employeeId, setEmployeeId] = useState('');
  const [assignNotes, setAssignNotes] = useState('');

  // Return modal state
  const [returnCondition, setReturnCondition] = useState<AssetCondition>('GOOD');
  const [returnNotes, setReturnNotes] = useState('');

  const activeCount = assignments.filter((a) => a.status === 'ACTIVE').length;
  const returnedCount = assignments.filter((a) => a.status === 'RETURNED').length;

  const columns: Column<AssetAssignment>[] = [
    {
      key: 'asset',
      header: 'Device & Asset Code',
      render: (asg) => (
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.625rem' }}>
          <div
            style={{
              width: '8px',
              height: '8px',
              marginTop: '6px',
              background: asg.status === 'ACTIVE' ? 'var(--tertiary)' : 'var(--primary-container)',
              borderRadius: '1px',
              flexShrink: 0,
            }}
          />
          <div>
            <div className="font-headline" style={{ fontSize: '14px', fontWeight: 600, color: 'var(--text-primary)' }}>
              {asg.asset?.name || 'Device'}
            </div>
            <div className="font-label-technical" style={{ color: 'var(--text-outline)', fontSize: '10px' }}>
              <span>{asg.asset?.assetCode || asg.assetId}</span>
              {asg.asset?.serialNumber && <span> • SN: {asg.asset.serialNumber}</span>}
            </div>
          </div>
        </div>
      ),
    },
    {
      key: 'employee',
      header: 'Assigned Employee',
      render: (asg) => (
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
              fontWeight: 700,
              fontSize: '13px',
              fontFamily: 'var(--font-headline)',
              flexShrink: 0,
            }}
          >
            {asg.employee?.firstName ? asg.employee.firstName.charAt(0) : 'E'}
          </div>
          <div>
            <div style={{ fontWeight: 600, color: 'var(--text-primary)', fontSize: '13.5px' }}>
              {asg.employee?.firstName} {asg.employee?.lastName}
            </div>
            <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
              {asg.employee?.department || asg.employee?.email}
            </div>
          </div>
        </div>
      ),
    },
    {
      key: 'assignedAt',
      header: 'Assigned Date',
      render: (asg) => (
        <div>
          <div style={{ fontSize: '12px', color: 'var(--text-primary)' }}>{formatDate(asg.assignedAt)}</div>
          <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Active Deployment</div>
        </div>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (asg) => <Badge variant={asg.status}>{asg.status}</Badge>,
    },
    {
      key: 'returnedAt',
      header: 'Return Audit',
      render: (asg) => {
        if (asg.status === 'RETURNED') {
          return (
            <div>
              <div style={{ fontSize: '12px', color: 'var(--text-primary)' }}>{formatDate(asg.returnedAt)}</div>
              {asg.returnCondition && (
                <div style={{ marginTop: '2px' }}>
                  <Badge variant={asg.returnCondition}>{asg.returnCondition}</Badge>
                </div>
              )}
            </div>
          );
        }
        return <span style={{ color: 'var(--text-muted)', fontSize: '12px' }}>Active in Custody</span>;
      },
    },
    {
      key: 'actions',
      header: 'Audit Protocol',
      align: 'right',
      render: (asg) => (
        <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
          {asg.status === 'ACTIVE' ? (
            <button
              onClick={() => {
                setActiveAssignment(asg);
                setReturnCondition('GOOD');
                setReturnNotes('');
                setIsReturnOpen(true);
              }}
              className="btn btn-primary btn-sm"
              style={{ fontSize: '11px', padding: '3px 8px' }}
            >
              <Icon name="assignment_return" size={15} color="#ffffff" />
              <span>Check In / Return</span>
            </button>
          ) : (
            <span className="font-label-technical" style={{ color: 'var(--text-outline)' }}>
              Checked In
            </span>
          )}
        </div>
      ),
    },
  ];

  const assetOptions = [
    { value: '', label: 'Select available asset...' },
    ...availableAssets.map((a) => ({
      value: a.id,
      label: `${a.assetCode} - ${a.name} (${a.brand || 'Equipment'})`,
    })),
  ];

  const employeeOptions = [
    { value: '', label: 'Select active employee...' },
    ...employees.map((e) => ({
      value: e.id,
      label: `${e.employeeCode} - ${e.firstName} ${e.lastName} (${e.department || 'Employee'})`,
    })),
  ];

  return (
    <AppShell
      title="Equipment Assignments & Returns"
      description="Manage employee hardware lifecycle, reconcile offboarding equipment batches, and audit returning machine condition states."
      actions={
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
          <Link href="/requests">
            <button className="btn btn-ghost" type="button">
              <Icon name="confirmation_number" size={16} />
              <span>Review Requests &amp; Tickets</span>
            </button>
          </Link>
          <button
            onClick={() => {
              setAssetId(availableAssets[0]?.id || '');
              setEmployeeId(employees[0]?.id || '');
              setAssignNotes('');
              setIsAssignOpen(true);
            }}
            className="btn btn-primary"
            type="button"
          >
            <Icon name="add_circle" size={16} color="#ffffff" />
            <span>New Assignment</span>
          </button>
        </div>
      }
    >
      {error && !isAssignOpen && !isReturnOpen && (
        <div
          style={{
            padding: '0.85rem 1rem',
            borderRadius: 'var(--radius-sm)',
            background: 'var(--error-bg)',
            border: '1px solid var(--error-border)',
            color: 'var(--error)',
            marginBottom: '1.25rem',
            fontSize: '13px',
          }}
        >
          {error}
        </div>
      )}

      {/* Key Metrics Row */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
          gap: '1.25rem',
          marginBottom: '1.5rem',
        }}
      >
        <div className="kpi-card">
          <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
            <div>
              <span className="font-label-technical" style={{ color: 'var(--text-outline)' }}>
                Current Fleet Active
              </span>
              <div className="font-headline" style={{ fontSize: '32px', color: 'var(--text-primary)', fontWeight: 700, marginTop: '4px' }}>
                {activeCount}
              </div>
            </div>
            <div style={{ padding: '0.35rem', background: 'var(--bg-surface-low)', color: 'var(--primary)' }}>
              <Icon name="laptop_mac" size={20} color="var(--primary)" />
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '12px', color: 'var(--text-muted)', marginTop: '0.75rem' }}>
            <span style={{ color: 'var(--primary)', fontWeight: 600 }}>Active deployment</span>
            <span className="font-label-technical">IN SERVICE</span>
          </div>
          <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: '3px', background: 'var(--primary-container)' }} />
        </div>

        <div className="kpi-card">
          <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
            <div>
              <span className="font-label-technical" style={{ color: 'var(--text-outline)' }}>
                Returned &amp; Audited
              </span>
              <div className="font-headline" style={{ fontSize: '32px', color: 'var(--text-primary)', fontWeight: 700, marginTop: '4px' }}>
                {returnedCount}
              </div>
            </div>
            <div style={{ padding: '0.35rem', background: 'var(--secondary-container)', color: 'var(--tertiary)' }}>
              <Icon name="sync" size={20} color="var(--tertiary)" />
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '12px', color: 'var(--text-muted)', marginTop: '0.75rem' }}>
            <span>Completed intakes</span>
            <span className="font-label-technical" style={{ color: 'var(--tertiary)' }}>HISTORICAL</span>
          </div>
          <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: '3px', background: 'var(--tertiary)' }} />
        </div>

        <div className="kpi-card">
          <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
            <div>
              <span className="font-label-technical" style={{ color: 'var(--text-outline)' }}>
                Available to Deploy
              </span>
              <div className="font-headline" style={{ fontSize: '32px', color: 'var(--primary)', fontWeight: 700, marginTop: '4px' }}>
                {availableAssets.length}
              </div>
            </div>
            <div style={{ padding: '0.35rem', background: 'var(--bg-surface-low)', color: 'var(--primary-container)' }}>
              <Icon name="warehouse" size={20} color="var(--primary)" />
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '12px', color: 'var(--text-muted)', marginTop: '0.75rem' }}>
            <span>Stock ready in depot</span>
            <span className="font-label-technical" style={{ color: 'var(--primary)' }}>DEPOT</span>
          </div>
          <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: '3px', background: 'var(--primary-container)' }} />
        </div>
      </div>

      {/* Filter Views Toolbar with Search */}
      <div
        className="card"
        style={{
          padding: '1rem 1.25rem',
          display: 'flex',
          flexDirection: 'column',
          gap: '0.85rem',
          marginBottom: '1.25rem',
        }}
      >
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem', alignItems: 'center', justifyContent: 'space-between' }}>
          {/* Search Bar */}
          <div style={{ position: 'relative', flex: '1 1 300px', minWidth: '260px' }}>
            <span
              style={{
                position: 'absolute',
                left: '12px',
                top: '50%',
                transform: 'translateY(-50%)',
                display: 'flex',
                alignItems: 'center',
                color: 'var(--text-muted)',
                pointerEvents: 'none',
              }}
            >
              <Icon name="search" size={17} />
            </span>
            <input
              type="text"
              className="input-field"
              placeholder="Search by device name, asset tag, employee..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              style={{ paddingLeft: '38px', paddingRight: search ? '36px' : '12px' }}
            />
            {search && (
              <button
                type="button"
                onClick={() => {
                  setSearch('');
                  setPage(1);
                }}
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

          {/* Category Filter */}
          <div style={{ minWidth: '180px' }}>
            <select
              className="input-field"
              value={categoryId}
              onChange={(e) => {
                setCategoryId(e.target.value);
                setPage(1);
              }}
              style={{ padding: '6px 12px', fontSize: '13px' }}
            >
              <option value="">All Categories</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          {(search || categoryId || statusFilter) && (
            <button
              onClick={() => {
                setSearch('');
                setCategoryId('');
                setStatusFilter('');
                setPage(1);
              }}
              className="btn btn-ghost btn-sm"
              style={{ color: 'var(--text-muted)', fontSize: '12px' }}
            >
              <Icon name="refresh" size={14} />
              <span>Reset Filters</span>
            </button>
          )}
        </div>

        {/* Status Filter Tabs */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap', borderTop: '1px solid var(--border-subtle)', paddingTop: '0.75rem' }}>
          <button
            onClick={() => {
              setStatusFilter('');
              setPage(1);
            }}
            className="btn btn-sm"
            style={{
              background: statusFilter === '' ? 'var(--text-primary)' : 'var(--bg-surface-low)',
              color: statusFilter === '' ? '#ffffff' : 'var(--text-primary)',
              padding: '3px 10px',
            }}
          >
            <span>All Checkouts</span>
            <span
              className="font-label-technical"
              style={{
                padding: '1px 5px',
                background: statusFilter === '' ? 'rgba(255,255,255,0.2)' : 'var(--border-subtle)',
              }}
            >
              {total}
            </span>
          </button>
          <button
            onClick={() => {
              setStatusFilter('ACTIVE');
              setPage(1);
            }}
            className="btn btn-sm"
            style={{
              background: statusFilter === 'ACTIVE' ? 'var(--tertiary)' : 'var(--bg-surface-low)',
              color: statusFilter === 'ACTIVE' ? '#ffffff' : 'var(--text-primary)',
              padding: '3px 10px',
            }}
          >
            <span>Active Custody</span>
            <span
              className="font-label-technical"
              style={{
                padding: '1px 5px',
                background: 'var(--secondary-container)',
                color: 'var(--tertiary)',
              }}
            >
              {activeCount}
            </span>
          </button>
          <button
            onClick={() => {
              setStatusFilter('RETURNED');
              setPage(1);
            }}
            className="btn btn-sm"
            style={{
              background: statusFilter === 'RETURNED' ? 'var(--primary-container)' : 'var(--bg-surface-low)',
              color: statusFilter === 'RETURNED' ? 'var(--on-primary-container)' : 'var(--text-primary)',
              padding: '3px 10px',
            }}
          >
            <span>Returned</span>
            <span
              className="font-label-technical"
              style={{
                padding: '1px 5px',
                background: 'var(--success-bg)',
                color: 'var(--primary)',
              }}
            >
              {returnedCount}
            </span>
          </button>
        </div>
      </div>

      <Table
        columns={columns}
        data={assignments}
        keyExtractor={(item) => item.id}
        isLoading={loading}
        emptyMessage="No equipment assignment records found."
      />

      <Pagination
        page={page}
        totalPages={totalPages}
        totalItems={total}
        limit={limit}
        onPageChange={setPage}
      />

      {/* New Assignment Modal */}
      <Modal
        isOpen={isAssignOpen}
        onClose={() => {
          setIsAssignOpen(false);
          setError(null);
        }}
        title="Deploy Asset to Employee"
        maxWidth="540px"
        error={isAssignOpen ? error : null}
        footer={
          <>
            <Button variant="ghost" onClick={() => setIsAssignOpen(false)} disabled={actionLoading}>
              Cancel
            </Button>
            <Button
              variant="primary"
              onClick={() =>
                handleCreateAssignment({
                  assetId,
                  employeeId,
                  notes: assignNotes.trim() || undefined,
                })
              }
              isLoading={actionLoading}
              disabled={!assetId || !employeeId}
            >
              Confirm Deployment
            </Button>
          </>
        }
      >
        <Select
          label="Select Equipment (Available in Depot)"
          required
          options={assetOptions}
          value={assetId}
          onChange={(e) => setAssetId(e.target.value)}
        />
        <Select
          label="Select Employee Custodian"
          required
          options={employeeOptions}
          value={employeeId}
          onChange={(e) => setEmployeeId(e.target.value)}
        />
        <div className="form-group">
          <label className="form-label">Deployment Notes &amp; Accessories</label>
          <textarea
            className="input-field"
            rows={3}
            placeholder="Charging brick, cables, sleeve, condition notes..."
            value={assignNotes}
            onChange={(e) => setAssignNotes(e.target.value)}
          />
        </div>
      </Modal>

      {/* Check In / Condition Assessment Modal (Stitch AI Layout) */}
      <Modal
        isOpen={isReturnOpen}
        onClose={() => {
          setIsReturnOpen(false);
          setActiveAssignment(null);
          setError(null);
        }}
        title="Asset Return &amp; Condition Assessment"
        maxWidth="640px"
        error={isReturnOpen ? error : null}
        footer={
          <>
            <Button variant="ghost" onClick={() => setIsReturnOpen(false)} disabled={actionLoading}>
              Cancel
            </Button>
            <Button
              variant="primary"
              onClick={() =>
                activeAssignment &&
                handleProcessReturn({
                  assignmentId: activeAssignment.id,
                  condition: returnCondition,
                  notes: returnNotes.trim() || undefined,
                })
              }
              isLoading={actionLoading}
            >
              <Icon name="check_circle" size={16} color="#ffffff" />
              <span>Complete Check-In &amp; Restock</span>
            </Button>
          </>
        }
      >
        {/* Meta Banner */}
        <div
          style={{
            background: 'var(--bg-surface-low)',
            padding: '0.75rem 1rem',
            borderRadius: 'var(--radius-xs)',
            marginBottom: '1rem',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '0.5rem',
          }}
        >
          <div>
            <div className="font-headline" style={{ fontSize: '14px', fontWeight: 600, color: 'var(--text-primary)' }}>
              {activeAssignment?.asset?.name}
            </div>
            <div className="font-label-technical" style={{ color: 'var(--text-outline)' }}>
              {activeAssignment?.asset?.assetCode} • SN: {activeAssignment?.asset?.serialNumber || '—'}
            </div>
          </div>
          <div style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
            Custodian: <strong>{activeAssignment?.employee?.firstName} {activeAssignment?.employee?.lastName}</strong>
          </div>
        </div>

        {/* Section 1: Hardware Grading Tiers */}
        <div style={{ marginBottom: '1.25rem' }}>
          <label className="font-label-technical" style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-primary)' }}>
            1. Overall Physical Hardware Condition
          </label>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(120px, 1fr))', gap: '0.5rem' }}>
            {[
              { tier: 'Tier A', cond: 'NEW', title: 'Excellent', desc: 'Like-New' },
              { tier: 'Tier B', cond: 'GOOD', title: 'Normal Wear', desc: 'Minor usage' },
              { tier: 'Tier C', cond: 'FAIR', title: 'Noticeable', desc: 'Minor scuffs' },
              { tier: 'Tier D', cond: 'DAMAGED', title: 'Damaged', desc: 'Broken part' },
            ].map((t) => {
              const isSelected = returnCondition === t.cond;
              return (
                <div
                  key={t.cond}
                  onClick={() => setReturnCondition(t.cond as AssetCondition)}
                  style={{
                    padding: '0.75rem 0.5rem',
                    background: isSelected ? 'rgba(0, 108, 73, 0.08)' : 'var(--bg-surface-low)',
                    border: isSelected ? '2px solid var(--primary-container)' : '1px solid var(--border-subtle)',
                    borderRadius: 'var(--radius-xs)',
                    cursor: 'pointer',
                    textAlign: 'center',
                  }}
                >
                  <div className="font-headline" style={{ fontSize: '13px', fontWeight: 700, color: 'var(--text-primary)' }}>
                    {t.tier}
                  </div>
                  <div style={{ fontSize: '11px', color: isSelected ? 'var(--primary)' : 'var(--text-muted)' }}>
                    {t.desc}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Section 2: Inspection notes */}
        <div className="form-group">
          <label className="font-label-technical" style={{ color: 'var(--text-primary)' }}>
            2. Inspection &amp; Battery Diagnostics Log
          </label>
          <textarea
            className="input-field"
            rows={3}
            placeholder="Display, keyboard, charger condition, chassis scuffs..."
            value={returnNotes}
            onChange={(e) => setReturnNotes(e.target.value)}
          />
        </div>
      </Modal>
    </AppShell>
  );
}

export default AssignmentsPageContainer;
