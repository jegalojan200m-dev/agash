'use client';

import React, { useState } from 'react';
import { AppShell } from '../../components/AppShell';
import { Table, Column } from '../../components/Table';
import { Badge } from '../../components/Badge';
import { Button } from '../../components/Button';
import { Select } from '../../components/Select';
import { Modal } from '../../components/Modal';
import { Icon } from '../../components/Icon';
import { useReturnsPage } from './hooks/useReturnsPage';
import { AssetAssignment } from '../../types/assignment.types';
import { formatDate } from '../assets-page/utils/asset-filters';

export function ReturnsPageContainer() {
  const {
    activeAssignments,
    returnedLogs,
    loading,
    actionLoading,
    error,
    isReturnModalOpen,
    selectedAssignment,
    condition,
    notes,
    setIsReturnModalOpen,
    setSelectedAssignment,
    setCondition,
    setNotes,
    handleProcessReturn,
    setError,
  } = useReturnsPage();

  const [activeTab, setActiveTab] = useState<'pending' | 'completed'>('pending');
  const [searchQuery, setSearchQuery] = useState('');
  const [conditionFilter, setConditionFilter] = useState('');

  const pendingColumns: Column<AssetAssignment>[] = [
    {
      key: 'asset',
      header: 'Equipment',
      render: (asg) => (
        <div>
          <div style={{ fontWeight: 600, color: 'var(--text-primary)' }}>
            {asg.asset?.name}
          </div>
          <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.75rem', color: 'var(--primary)' }}>
            {asg.asset?.assetCode}
          </div>
        </div>
      ),
    },
    {
      key: 'employee',
      header: 'Current Custodian',
      render: (asg) => (
        <div>
          <div style={{ fontWeight: 600, color: 'var(--text-primary)' }}>
            {asg.employee?.firstName} {asg.employee?.lastName}
          </div>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
            {asg.employee?.department || asg.employee?.email}
          </div>
        </div>
      ),
    },
    {
      key: 'assignedAt',
      header: 'Assigned Date',
      render: (asg) => <span style={{ fontSize: '0.8125rem' }}>{formatDate(asg.assignedAt)}</span>,
    },
    {
      key: 'actions',
      header: 'Action',
      align: 'right',
      render: (asg) => (
        <Button
          variant="primary"
          size="sm"
          onClick={() => {
            setSelectedAssignment(asg);
            setCondition('GOOD');
            setNotes('');
            setIsReturnModalOpen(true);
          }}
        >
          Check In Asset
        </Button>
      ),
    },
  ];

  const completedColumns: Column<AssetAssignment>[] = [
    {
      key: 'asset',
      header: 'Equipment',
      render: (asg) => (
        <div>
          <div style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{asg.asset?.name}</div>
          <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
            {asg.asset?.assetCode}
          </div>
        </div>
      ),
    },
    {
      key: 'employee',
      header: 'Returned By',
      render: (asg) => (
        <div>
          <div style={{ fontWeight: 600, color: 'var(--text-primary)' }}>
            {asg.employee?.firstName} {asg.employee?.lastName}
          </div>
        </div>
      ),
    },
    {
      key: 'returnedAt',
      header: 'Returned Date',
      render: (asg) => <span style={{ fontSize: '0.8125rem' }}>{formatDate(asg.returnedAt)}</span>,
    },
    {
      key: 'returnCondition',
      header: 'Intake Condition',
      render: (asg) => (
        <Badge variant={asg.returnCondition || 'GOOD'}>{asg.returnCondition || 'GOOD'}</Badge>
      ),
    },
    {
      key: 'notes',
      header: 'Inspector Notes',
      render: (asg) => (
        <span style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)' }}>
          {asg.notes || '—'}
        </span>
      ),
    },
  ];

  const conditionOptions = [
    { value: 'NEW', label: 'New (Pristine)' },
    { value: 'GOOD', label: 'Good (Minor wear)' },
    { value: 'FAIR', label: 'Fair (Noticeable cosmetic signs)' },
    { value: 'DAMAGED', label: 'Damaged (Requires maintenance)' },
  ];

  const filterList = (list: AssetAssignment[]) => {
    return list.filter((asg) => {
      // Condition filter
      if (conditionFilter) {
        if (activeTab === 'completed' && asg.returnCondition !== conditionFilter) {
          return false;
        }
        if (activeTab === 'pending' && asg.asset?.condition !== conditionFilter) {
          return false;
        }
      }

      // Search query
      if (!searchQuery.trim()) return true;
      const q = searchQuery.toLowerCase().trim();
      const assetName = (asg.asset?.name || '').toLowerCase();
      const assetCode = (asg.asset?.assetCode || '').toLowerCase();
      const serial = (asg.asset?.serialNumber || '').toLowerCase();
      const empName = `${asg.employee?.firstName || ''} ${asg.employee?.lastName || ''}`.toLowerCase();
      const empEmail = (asg.employee?.email || '').toLowerCase();
      const empDept = (asg.employee?.department || '').toLowerCase();
      const notesStr = (asg.notes || '').toLowerCase();

      return (
        assetName.includes(q) ||
        assetCode.includes(q) ||
        serial.includes(q) ||
        empName.includes(q) ||
        empEmail.includes(q) ||
        empDept.includes(q) ||
        notesStr.includes(q)
      );
    });
  };

  const filteredActive = filterList(activeAssignments);
  const filteredReturned = filterList(returnedLogs);

  return (
    <AppShell
      title="Asset Returns & Intake"
      description="Process returned devices, assess equipment condition, and restore inventory stock."
    >
      {error && !isReturnModalOpen && (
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

      {/* Tabs */}
      <div
        style={{
          display: 'flex',
          gap: '0.5rem',
          marginBottom: '1.25rem',
          borderBottom: '1px solid var(--border-subtle)',
          paddingBottom: '0.5rem',
        }}
      >
        <button
          className={`btn btn-sm ${activeTab === 'pending' ? 'btn-primary' : 'btn-ghost'}`}
          onClick={() => setActiveTab('pending')}
        >
          Active Deployments ({activeAssignments.length})
        </button>
        <button
          className={`btn btn-sm ${activeTab === 'completed' ? 'btn-primary' : 'btn-ghost'}`}
          onClick={() => setActiveTab('completed')}
        >
          Completed Returns ({returnedLogs.length})
        </button>
      </div>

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
            placeholder="Search by equipment name, asset code, serial, employee..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            style={{ paddingLeft: '38px', paddingRight: searchQuery ? '36px' : '12px' }}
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

        <div style={{ minWidth: '170px' }}>
          <select
            className="input-field"
            value={conditionFilter}
            onChange={(e) => setConditionFilter(e.target.value)}
            style={{ padding: '6px 12px', fontSize: '13px' }}
          >
            <option value="">All Condition States</option>
            <option value="NEW">New Condition</option>
            <option value="GOOD">Good Condition</option>
            <option value="FAIR">Fair Condition</option>
            <option value="DAMAGED">Damaged / Malfunction</option>
          </select>
        </div>

        {(searchQuery || conditionFilter) && (
          <button
            onClick={() => {
              setSearchQuery('');
              setConditionFilter('');
            }}
            className="btn btn-ghost btn-sm"
            style={{ color: 'var(--text-muted)', fontSize: '12px' }}
          >
            <Icon name="refresh" size={14} />
            <span>Reset Filters</span>
          </button>
        )}
      </div>

      {activeTab === 'pending' ? (
        <Table
          columns={pendingColumns}
          data={filteredActive}
          keyExtractor={(item) => item.id}
          isLoading={loading}
          emptyMessage="No pending equipment assigned for return matching query"
        />
      ) : (
        <Table
          columns={completedColumns}
          data={filteredReturned}
          keyExtractor={(item) => item.id}
          isLoading={loading}
          emptyMessage="No returned equipment logs match query"
        />
      )}

      {/* Return Modal */}
      <Modal
        isOpen={isReturnModalOpen}
        onClose={() => {
          setIsReturnModalOpen(false);
          setSelectedAssignment(null);
          setError(null);
        }}
        title={`Check In: ${selectedAssignment?.asset?.name || 'Equipment'}`}
        maxWidth="480px"
        error={isReturnModalOpen ? error : null}
        footer={
          <>
            <Button
              variant="ghost"
              onClick={() => setIsReturnModalOpen(false)}
              disabled={actionLoading}
            >
              Cancel
            </Button>
            <Button
              variant="primary"
              onClick={() =>
                selectedAssignment &&
                handleProcessReturn({
                  assignmentId: selectedAssignment.id,
                  condition,
                  notes: notes.trim() || undefined,
                })
              }
              isLoading={actionLoading}
            >
              Confirm Intake
            </Button>
          </>
        }
      >
        <div
          style={{
            marginBottom: '1rem',
            padding: '0.875rem',
            background: 'var(--bg-surface-elevated)',
            borderRadius: 'var(--radius-md)',
          }}
        >
          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Returning Custodian</div>
          <div style={{ fontWeight: 600, color: 'var(--text-primary)' }}>
            {selectedAssignment?.employee?.firstName} {selectedAssignment?.employee?.lastName}
          </div>
          <div style={{ fontSize: '0.75rem', color: 'var(--primary)', marginTop: '0.25rem' }}>
            {selectedAssignment?.asset?.assetCode}
          </div>
        </div>

        <Select
          label="Intake Condition Assessment"
          required
          options={conditionOptions}
          value={condition}
          onChange={(e) => setCondition(e.target.value as any)}
        />

        <div className="form-group">
          <label className="form-label">Inspection Notes</label>
          <textarea
            className="input-field"
            rows={3}
            placeholder="Operational check, accessories returned, damages..."
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
          />
        </div>
      </Modal>
    </AppShell>
  );
}

export default ReturnsPageContainer;
