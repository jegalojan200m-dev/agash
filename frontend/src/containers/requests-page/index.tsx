'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { AppShell } from '../../components/AppShell';
import { Table, Column } from '../../components/Table';
import { Badge } from '../../components/Badge';
import { Button } from '../../components/Button';
import { Icon } from '../../components/Icon';
import { assetRequestsService } from '../../services/asset-requests/asset-requests.service';
import { AssetRequest, RequestStatus, RequestType } from '../../types/asset-request.types';
import { ResolveTicketModal } from './components/ResolveTicketModal';
import { formatDate } from '../assets-page/utils/asset-filters';

export function RequestsPageContainer() {
  const [requests, setRequests] = useState<AssetRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Filters
  const [statusFilter, setStatusFilter] = useState<string>('');
  const [typeFilter, setTypeFilter] = useState<string>('');
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Selected request for resolving
  const [selectedRequest, setSelectedRequest] = useState<AssetRequest | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const fetchRequests = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await assetRequestsService.getAllRequests({
        status: statusFilter || undefined,
        type: typeFilter || undefined,
      });
      setRequests(data);
    } catch (err: any) {
      console.error('Failed to load asset requests', err);
      setError('Unable to load employee requests. Please verify your connection.');
    } finally {
      setLoading(false);
    }
  }, [statusFilter, typeFilter]);

  useEffect(() => {
    fetchRequests();
  }, [fetchRequests]);

  // Derived counts
  const pendingCount = requests.filter((r) => r.status === 'PENDING').length;
  const newAssetCount = requests.filter((r) => r.type === 'NEW_ASSET').length;
  const incidentCount = requests.filter((r) => r.type === 'DAMAGED_REPORT' || r.type === 'LOST_REPORT').length;
  const resolvedCount = requests.filter((r) => r.status === 'RESOLVED' || r.status === 'APPROVED').length;

  const filteredRequests = requests.filter((r) => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase().trim();
    const empName = `${r.employee?.firstName || ''} ${r.employee?.lastName || ''}`.toLowerCase();
    const empEmail = (r.employee?.email || '').toLowerCase();
    const empCode = (r.employee?.employeeCode || '').toLowerCase();
    const empDept = (r.employee?.department || '').toLowerCase();
    const catName = (r.category?.name || '').toLowerCase();
    const assetName = (r.asset?.name || '').toLowerCase();
    const assetCode = (r.asset?.assetCode || '').toLowerCase();
    const serial = (r.asset?.serialNumber || '').toLowerCase();
    const reason = (r.reason || '').toLowerCase();

    return (
      empName.includes(q) ||
      empEmail.includes(q) ||
      empCode.includes(q) ||
      empDept.includes(q) ||
      catName.includes(q) ||
      assetName.includes(q) ||
      assetCode.includes(q) ||
      serial.includes(q) ||
      reason.includes(q)
    );
  });

  const getTypeBadge = (type: RequestType) => {
    switch (type) {
      case 'NEW_ASSET':
        return (
          <span
            style={{
              padding: '2px 8px',
              borderRadius: '4px',
              background: 'rgba(37, 99, 235, 0.1)',
              color: '#2563eb',
              fontWeight: 600,
              fontSize: '11px',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '4px',
            }}
          >
            <Icon name="add_circle" size={13} color="#2563eb" />
            <span>New Asset</span>
          </span>
        );
      case 'DAMAGED_REPORT':
        return (
          <span
            style={{
              padding: '2px 8px',
              borderRadius: '4px',
              background: 'rgba(245, 158, 11, 0.1)',
              color: '#d97706',
              fontWeight: 600,
              fontSize: '11px',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '4px',
            }}
          >
            <Icon name="warning" size={13} color="#d97706" />
            <span>Damaged Report</span>
          </span>
        );
      case 'LOST_REPORT':
        return (
          <span
            style={{
              padding: '2px 8px',
              borderRadius: '4px',
              background: 'rgba(239, 68, 68, 0.1)',
              color: '#ef4444',
              fontWeight: 600,
              fontSize: '11px',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '4px',
            }}
          >
            <Icon name="search_off" size={13} color="#ef4444" />
            <span>Lost Device</span>
          </span>
        );
    }
  };

  const getStatusBadge = (status: RequestStatus) => {
    switch (status) {
      case 'PENDING':
        return <Badge variant="warning">Pending Action</Badge>;
      case 'APPROVED':
        return <Badge variant="success">Approved &amp; Deployed</Badge>;
      case 'RESOLVED':
        return <Badge variant="success">Resolved</Badge>;
      case 'REJECTED':
        return <Badge variant="danger">Rejected</Badge>;
    }
  };

  const columns: Column<AssetRequest>[] = [
    {
      key: 'employee',
      header: 'Employee Details',
      render: (req) => (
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
              flexShrink: 0,
            }}
          >
            {req.employee?.firstName?.[0] || 'E'}
          </div>
          <div>
            <div style={{ fontWeight: 600, color: 'var(--text-primary)', fontSize: '13.5px' }}>
              {req.employee?.firstName} {req.employee?.lastName}
            </div>
            <div style={{ fontSize: '11.5px', color: 'var(--text-muted)' }}>
              {req.employee?.department || 'Department'} • {req.employee?.email}
            </div>
          </div>
        </div>
      ),
    },
    {
      key: 'type',
      header: 'Request Type',
      render: (req) => getTypeBadge(req.type),
    },
    {
      key: 'target',
      header: 'Subject / Equipment',
      render: (req) => (
        <div>
          {req.type === 'NEW_ASSET' ? (
            <div>
              <div style={{ fontWeight: 600, color: 'var(--primary)', fontSize: '13px' }}>
                {req.category?.name || 'Category'}
              </div>
              <div style={{ fontSize: '10.5px', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>
                Requested Hardware Class
              </div>
            </div>
          ) : (
            <div>
              <div style={{ fontWeight: 600, color: 'var(--text-primary)', fontSize: '13px' }}>
                {req.asset?.name || 'Device'}
              </div>
              <div style={{ fontSize: '10.5px', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>
                {req.asset?.assetCode} {req.asset?.serialNumber && `• SN: ${req.asset.serialNumber}`}
              </div>
            </div>
          )}
        </div>
      ),
    },
    {
      key: 'reason',
      header: 'Justification / Issue',
      render: (req) => (
        <div style={{ maxWidth: '280px' }}>
          <p
            style={{
              margin: 0,
              fontSize: '12.5px',
              color: 'var(--text-secondary)',
              lineHeight: 1.4,
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
            }}
            title={req.reason}
          >
            "{req.reason}"
          </p>
          {req.adminNotes && (
            <div style={{ fontSize: '11px', color: 'var(--primary)', marginTop: '2px', fontStyle: 'italic' }}>
              Admin Note: {req.adminNotes}
            </div>
          )}
        </div>
      ),
    },
    {
      key: 'createdAt',
      header: 'Date Submitted',
      render: (req) => (
        <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
          {formatDate(req.createdAt)}
        </span>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (req) => getStatusBadge(req.status),
    },
    {
      key: 'actions',
      header: 'Action Protocol',
      align: 'right',
      render: (req) => (
        <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
          {req.status === 'PENDING' ? (
            <Button
              variant="primary"
              size="sm"
              onClick={() => {
                setSelectedRequest(req);
                setIsModalOpen(true);
              }}
            >
              <Icon name="gavel" size={14} color="#ffffff" />
              <span>Take Action</span>
            </Button>
          ) : (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                setSelectedRequest(req);
                setIsModalOpen(true);
              }}
            >
              <Icon name="visibility" size={14} />
              <span>Details</span>
            </Button>
          )}
        </div>
      ),
    },
  ];

  return (
    <AppShell
      title="Employee Requests & Incident Tickets"
      description="Review staff equipment requests, resolve damaged or lost asset reports, and provision replacement inventory directly to personnel."
    >
      {error && (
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

      {/* KPI Row */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
          gap: '1.25rem',
          marginBottom: '1.5rem',
        }}
      >
        <div className="kpi-card">
          <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
            <div>
              <span className="font-label-technical" style={{ color: 'var(--text-outline)' }}>
                Pending Review
              </span>
              <div className="font-headline" style={{ fontSize: '32px', color: pendingCount > 0 ? '#ef4444' : 'var(--text-primary)', fontWeight: 700, marginTop: '4px' }}>
                {pendingCount}
              </div>
            </div>
            <div style={{ padding: '0.35rem', background: 'rgba(239, 68, 68, 0.1)', color: '#ef4444' }}>
              <Icon name="pending_actions" size={20} color="#ef4444" />
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '12px', color: 'var(--text-muted)', marginTop: '0.75rem' }}>
            <span style={{ color: pendingCount > 0 ? '#ef4444' : 'inherit', fontWeight: 600 }}>Action Required</span>
            <span className="font-label-technical">URGENT</span>
          </div>
          <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: '3px', background: pendingCount > 0 ? '#ef4444' : 'var(--border-subtle)' }} />
        </div>

        <div className="kpi-card">
          <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
            <div>
              <span className="font-label-technical" style={{ color: 'var(--text-outline)' }}>
                New Asset Requests
              </span>
              <div className="font-headline" style={{ fontSize: '32px', color: 'var(--primary)', fontWeight: 700, marginTop: '4px' }}>
                {newAssetCount}
              </div>
            </div>
            <div style={{ padding: '0.35rem', background: 'var(--bg-surface-low)', color: 'var(--primary)' }}>
              <Icon name="add_circle" size={20} color="var(--primary)" />
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '12px', color: 'var(--text-muted)', marginTop: '0.75rem' }}>
            <span>Hardware allocation</span>
            <span className="font-label-technical">NEW</span>
          </div>
          <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: '3px', background: 'var(--primary-container)' }} />
        </div>

        <div className="kpi-card">
          <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
            <div>
              <span className="font-label-technical" style={{ color: 'var(--text-outline)' }}>
                Incident Reports
              </span>
              <div className="font-headline" style={{ fontSize: '32px', color: '#f59e0b', fontWeight: 700, marginTop: '4px' }}>
                {incidentCount}
              </div>
            </div>
            <div style={{ padding: '0.35rem', background: 'rgba(245, 158, 11, 0.1)', color: '#d97706' }}>
              <Icon name="warning" size={20} color="#d97706" />
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '12px', color: 'var(--text-muted)', marginTop: '0.75rem' }}>
            <span>Damaged &amp; Lost items</span>
            <span className="font-label-technical" style={{ color: '#d97706' }}>INCIDENTS</span>
          </div>
          <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: '3px', background: '#f59e0b' }} />
        </div>

        <div className="kpi-card">
          <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
            <div>
              <span className="font-label-technical" style={{ color: 'var(--text-outline)' }}>
                Resolved / Closed
              </span>
              <div className="font-headline" style={{ fontSize: '32px', color: 'var(--tertiary)', fontWeight: 700, marginTop: '4px' }}>
                {resolvedCount}
              </div>
            </div>
            <div style={{ padding: '0.35rem', background: 'var(--secondary-container)', color: 'var(--tertiary)' }}>
              <Icon name="task_alt" size={20} color="var(--tertiary)" />
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '12px', color: 'var(--text-muted)', marginTop: '0.75rem' }}>
            <span>Historical completed</span>
            <span className="font-label-technical" style={{ color: 'var(--tertiary)' }}>CLOSED</span>
          </div>
          <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: '3px', background: 'var(--tertiary)' }} />
        </div>
      </div>

      {/* Filter Views Toolbar with Search Bar */}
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
          {/* Search Input */}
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
              placeholder="Search by employee, category, device tag, serial, reason..."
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

          {/* Type Filter Select */}
          <div style={{ minWidth: '200px' }}>
            <select
              className="input-field"
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              style={{ padding: '6px 12px', fontSize: '13px' }}
            >
              <option value="">All Categories &amp; Types</option>
              <option value="NEW_ASSET">New Hardware Requests</option>
              <option value="DAMAGED_REPORT">Damaged Reports</option>
              <option value="LOST_REPORT">Lost Device Reports</option>
            </select>
          </div>

          {(searchQuery || typeFilter || statusFilter) && (
            <button
              onClick={() => {
                setSearchQuery('');
                setTypeFilter('');
                setStatusFilter('');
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
            onClick={() => setStatusFilter('')}
            className="btn btn-sm"
            style={{
              background: statusFilter === '' ? 'var(--text-primary)' : 'var(--bg-surface-low)',
              color: statusFilter === '' ? '#ffffff' : 'var(--text-primary)',
              padding: '3px 10px',
            }}
          >
            <span>All Requests</span>
            <span
              className="font-label-technical"
              style={{
                padding: '1px 5px',
                background: statusFilter === '' ? 'rgba(255,255,255,0.2)' : 'var(--border-subtle)',
              }}
            >
              {filteredRequests.length}
            </span>
          </button>

          <button
            onClick={() => setStatusFilter('PENDING')}
            className="btn btn-sm"
            style={{
              background: statusFilter === 'PENDING' ? '#ef4444' : 'var(--bg-surface-low)',
              color: statusFilter === 'PENDING' ? '#ffffff' : 'var(--text-primary)',
              padding: '3px 10px',
            }}
          >
            <span>Pending Action</span>
            <span
              className="font-label-technical"
              style={{
                padding: '1px 5px',
                background: statusFilter === 'PENDING' ? 'rgba(255,255,255,0.2)' : 'rgba(239, 68, 68, 0.1)',
                color: statusFilter === 'PENDING' ? '#ffffff' : '#ef4444',
              }}
            >
              {pendingCount}
            </span>
          </button>

          <button
            onClick={() => setStatusFilter('RESOLVED')}
            className="btn btn-sm"
            style={{
              background: statusFilter === 'RESOLVED' ? 'var(--primary)' : 'var(--bg-surface-low)',
              color: statusFilter === 'RESOLVED' ? '#ffffff' : 'var(--text-primary)',
              padding: '3px 10px',
            }}
          >
            <span>Resolved</span>
          </button>

          <button
            onClick={() => setStatusFilter('REJECTED')}
            className="btn btn-sm"
            style={{
              background: statusFilter === 'REJECTED' ? 'var(--text-muted)' : 'var(--bg-surface-low)',
              color: statusFilter === 'REJECTED' ? '#ffffff' : 'var(--text-primary)',
              padding: '3px 10px',
            }}
          >
            <span>Rejected</span>
          </button>
        </div>
      </div>

      <Table
        columns={columns}
        data={filteredRequests}
        keyExtractor={(item) => item.id}
        isLoading={loading}
        emptyMessage="No employee requests or incident tickets match your query."
      />

      {/* Modal for resolving request */}
      <ResolveTicketModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        request={selectedRequest}
        onSuccess={() => {
          fetchRequests();
        }}
      />
    </AppShell>
  );
}
