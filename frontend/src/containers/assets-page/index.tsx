'use client';

import React, { useEffect, useState } from 'react';
import { AppShell } from '../../components/AppShell';
import { Pagination } from '../../components/Pagination';
import { ConfirmDialog } from '../../components/ConfirmDialog';
import { Modal } from '../../components/Modal';
import { Badge } from '../../components/Badge';
import { Button } from '../../components/Button';
import { Icon } from '../../components/Icon';
import { authService } from '../../services/auth/auth.service';
import { UserProfile } from '../../types/auth.types';
import { useAssetsPage } from './hooks/useAssetsPage';
import { AssetFilters } from './components/AssetFilters';
import { AssetsTable } from './components/AssetsTable';
import { CreateAssetForm } from './components/CreateAssetForm';
import { EditAssetForm } from './components/EditAssetForm';
import { AssetDetailsModal } from './components/AssetDetailsModal';
import { formatDate } from './utils/asset-filters';

export function AssetsPageContainer() {
  const [user, setUser] = useState<UserProfile | null>(() => {
    return typeof window !== 'undefined' ? authService.getCurrentSessionUser() : null;
  });

  useEffect(() => {
    const sessionUser = authService.getCurrentSessionUser();
    if (sessionUser) {
      setUser(sessionUser);
    } else {
      authService.getCurrentUser().then(setUser).catch(() => {});
    }
  }, []);

  const isEmployee = user?.role?.toUpperCase() === 'EMPLOYEE';
  const isAdmin = user?.role === 'ADMIN';

  const {
    assets,
    categories,
    loading,
    actionLoading,
    error,
    page,
    totalPages,
    total,
    counts,
    limit,
    search,
    selectedStatus,
    selectedCategoryId,
    isCreateOpen,
    isEditOpen,
    isDeleteOpen,
    isHistoryOpen,
    isDetailsOpen,
    activeAsset,
    historyItems,
    historyLoading,
    setPage,
    setSearch,
    setSelectedStatus,
    setSelectedCategoryId,
    setIsCreateOpen,
    setIsEditOpen,
    setIsDeleteOpen,
    setIsHistoryOpen,
    setIsDetailsOpen,
    setActiveAsset,
    handleCreateAsset,
    handleUpdateAsset,
    handleDeleteAsset,
    handleOpenHistory,
    setError,
  } = useAssetsPage();

  const availableCount = counts.available;
  const assignedCount = counts.assigned;
  const damagedCount = counts.damagedOrRepair;
  const totalTracked = counts.total;

  return (
    <AppShell
      title={isEmployee ? 'My Hardware Assets' : 'Hardware & Device Inventory'}
      description={
        isEmployee
          ? 'Physical hardware devices and IT equipment currently assigned to your care and custody.'
          : 'Search, filter, and audit equipment across all company pods, warranty periods, and active custodians.'
      }
      actions={
        isAdmin ? (
          <button
            onClick={() => setIsCreateOpen(true)}
            className="btn btn-primary"
            type="button"
          >
            <Icon name="add_circle" size={18} color="#ffffff" />
            <span>Register Asset</span>
          </button>
        ) : null
      }
    >
      {error && !isCreateOpen && !isEditOpen && !isHistoryOpen && !isDetailsOpen && (
        <div
          style={{
            padding: '1rem 1.25rem',
            borderRadius: '12px',
            background: 'var(--error-bg)',
            border: '1px solid var(--error-border)',
            color: 'var(--error)',
            marginBottom: '1.5rem',
            fontSize: '13px',
            display: 'flex',
            alignItems: 'center',
            gap: '0.75rem',
            boxShadow: 'var(--shadow-sm)',
          }}
        >
          <Icon name="error" size={20} color="var(--error)" />
          <span style={{ fontWeight: 500 }}>{error}</span>
        </div>
      )}

      {/* Metric Telemetry Ribbon / Quick Counters */}
      {isEmployee ? (
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
            gap: '1.25rem',
            marginBottom: '1.75rem',
          }}
        >
          <div className="kpi-card" style={{ '--card-accent': 'linear-gradient(90deg, #10b981 0%, #059669 100%)' } as any}>
            <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
              <div>
                <span style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                  Devices in Custody
                </span>
                <div className="font-headline" style={{ fontSize: '32px', color: '#059669', fontWeight: 800, marginTop: '0.35rem' }}>
                  {total}
                </div>
              </div>
              <div className="kpi-icon-box" style={{ background: '#ecfdf5' }}>
                <Icon name="devices" size={22} color="#059669" />
              </div>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: '1rem', paddingTop: '0.75rem', borderTop: '1px solid var(--border-subtle)', fontSize: '12px', color: 'var(--text-muted)' }}>
              <span>Assigned to you</span>
              <span style={{ fontWeight: 600, color: '#059669' }}>Active Custody</span>
            </div>
          </div>
        </div>
      ) : (
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
            gap: '1.25rem',
            marginBottom: '1.75rem',
          }}
        >
          {/* Card 1: Total Tracked */}
          <div className="kpi-card">
            <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
              <div>
                <span style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                  Total Tracked
                </span>
                <div className="font-headline" style={{ fontSize: '32px', color: 'var(--text-primary)', fontWeight: 800, marginTop: '0.35rem' }}>
                  {totalTracked}
                </div>
              </div>
              <div className="kpi-icon-box" style={{ background: '#f1f5f9' }}>
                <Icon name="inventory_2" size={22} color="var(--text-secondary)" />
              </div>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: '1rem', paddingTop: '0.75rem', borderTop: '1px solid var(--border-subtle)', fontSize: '12px', color: 'var(--text-muted)' }}>
              <span>Active in registry</span>
              <span style={{ fontWeight: 600, color: 'var(--text-primary)' }}>100% cataloged</span>
            </div>
          </div>

          {/* Card 2: Available in Depot */}
          <div className="kpi-card">
            <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
              <div>
                <span style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                  Available in Depot
                </span>
                <div className="font-headline" style={{ fontSize: '32px', color: '#059669', fontWeight: 800, marginTop: '0.35rem' }}>
                  {availableCount}
                </div>
              </div>
              <div className="kpi-icon-box" style={{ background: '#ecfdf5' }}>
                <Icon name="check_circle" size={22} color="#059669" />
              </div>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: '1rem', paddingTop: '0.75rem', borderTop: '1px solid var(--border-subtle)', fontSize: '12px', color: 'var(--text-muted)' }}>
              <span style={{ color: '#059669', fontWeight: 600 }}>Ready to assign</span>
              <span>{totalTracked > 0 ? Math.round((availableCount / totalTracked) * 100) : 0}% of fleet</span>
            </div>
          </div>

          {/* Card 3: Active Assignments */}
          <div className="kpi-card">
            <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
              <div>
                <span style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                  Active Assignments
                </span>
                <div className="font-headline" style={{ fontSize: '32px', color: '#2563eb', fontWeight: 800, marginTop: '0.35rem' }}>
                  {assignedCount}
                </div>
              </div>
              <div className="kpi-icon-box" style={{ background: '#eff6ff' }}>
                <Icon name="how_to_reg" size={22} color="#2563eb" />
              </div>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: '1rem', paddingTop: '0.75rem', borderTop: '1px solid var(--border-subtle)', fontSize: '12px', color: 'var(--text-muted)' }}>
              <span style={{ color: '#2563eb', fontWeight: 600 }}>In Employee Custody</span>
              <span>{totalTracked > 0 ? Math.round((assignedCount / totalTracked) * 100) : 0}% deployed</span>
            </div>
          </div>

          {/* Card 4: Damaged / Repair */}
          <div className="kpi-card">
            <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
              <div>
                <span style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                  Damaged / Repair
                </span>
                <div className="font-headline" style={{ fontSize: '32px', color: damagedCount > 0 ? '#d97706' : 'var(--text-primary)', fontWeight: 800, marginTop: '0.35rem' }}>
                  {damagedCount}
                </div>
              </div>
              <div className="kpi-icon-box" style={{ background: '#fffbeb' }}>
                <Icon name="error" size={22} color="#d97706" />
              </div>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: '1rem', paddingTop: '0.75rem', borderTop: '1px solid var(--border-subtle)', fontSize: '12px', color: 'var(--text-muted)' }}>
              <span style={{ color: damagedCount > 0 ? '#d97706' : '#059669', fontWeight: 600 }}>
                {damagedCount > 0 ? 'Maint. Required' : 'Zero Defects'}
              </span>
              <span>Logistics inspection</span>
            </div>
          </div>
        </div>
      )}

      {/* Filter and search bar */}
      <AssetFilters
        search={search}
        onSearchChange={setSearch}
        status={selectedStatus}
        onStatusChange={setSelectedStatus}
        categoryId={selectedCategoryId}
        onCategoryChange={setSelectedCategoryId}
        categories={categories}
        onClearFilters={() => {
          setSearch('');
          setSelectedStatus('');
          setSelectedCategoryId('');
        }}
        onAddNew={isAdmin ? () => setIsCreateOpen(true) : undefined}
        totalCount={totalTracked}
        availableCount={availableCount}
        assignedCount={assignedCount}
        damagedCount={damagedCount}
      />

      {/* Main Table */}
      <AssetsTable
        assets={assets}
        isLoading={loading}
        canEdit={isAdmin}
        onEdit={(asset) => {
          setActiveAsset(asset);
          setIsEditOpen(true);
        }}
        onViewHistory={handleOpenHistory}
        onViewDetails={(asset) => {
          setActiveAsset(asset);
          setIsDetailsOpen(true);
        }}
      />

      {/* Pagination Bar */}
      <Pagination
        page={page}
        totalPages={totalPages}
        totalItems={total}
        limit={limit}
        onPageChange={setPage}
      />

      {/* Create Asset Modal */}
      <CreateAssetForm
        isOpen={isCreateOpen}
        onClose={() => {
          setIsCreateOpen(false);
          setError(null);
        }}
        onSubmit={handleCreateAsset}
        categories={categories}
        isLoading={actionLoading}
        error={isCreateOpen ? error : null}
      />

      {/* Edit Asset Modal */}
      <EditAssetForm
        isOpen={isEditOpen}
        onClose={() => {
          setIsEditOpen(false);
          setError(null);
        }}
        onSubmit={handleUpdateAsset}
        asset={activeAsset}
        categories={categories}
        isLoading={actionLoading}
        error={isEditOpen ? error : null}
      />

      {/* Asset Specifications & Procurement Details Modal */}
      <AssetDetailsModal
        isOpen={isDetailsOpen}
        onClose={() => setIsDetailsOpen(false)}
        asset={activeAsset}
        onEdit={
          isAdmin
            ? (asset) => {
                setActiveAsset(asset);
                setIsEditOpen(true);
              }
            : undefined
        }
        onViewHistory={handleOpenHistory}
      />

      {/* Lifecycle Audit History Modal */}
      <Modal
        isOpen={isHistoryOpen}
        onClose={() => setIsHistoryOpen(false)}
        title={
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.625rem' }}>
            <Icon name="history" size={20} color="var(--primary)" />
            <span>Asset Lifecycle Audit Trail</span>
          </div>
        }
        maxWidth="680px"
        footer={
          <Button variant="secondary" onClick={() => setIsHistoryOpen(false)}>
            Close
          </Button>
        }
      >
        <div style={{ marginBottom: '1.25rem', paddingBottom: '0.75rem', borderBottom: '1px solid var(--border-subtle)' }}>
          <div style={{ fontSize: '16px', fontWeight: 700, color: 'var(--text-primary)' }}>
            {activeAsset?.name}
          </div>
          <div style={{ display: 'flex', gap: '1rem', marginTop: '0.25rem', fontSize: '12px', color: 'var(--text-muted)' }}>
            <span>TAG: {activeAsset?.assetCode}</span>
            <span>SERIAL: {activeAsset?.serialNumber || 'N/A'}</span>
            <span>MODEL: {activeAsset?.model || 'Standard'}</span>
          </div>
        </div>

        {historyLoading ? (
          <div style={{ textAlign: 'center', padding: '2.5rem', color: 'var(--text-muted)' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.75rem' }}>
              <svg className="animate-spin" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="var(--primary)" strokeWidth="2.5">
                <path d="M21 12a9 9 0 1 1-6.219-8.56" />
              </svg>
              <span>Loading ledger history...</span>
            </div>
          </div>
        ) : historyItems.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)', fontSize: '13px' }}>
            No lifecycle events recorded for this asset yet.
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {historyItems.map((event, idx) => (
              <div
                key={event.id || idx}
                style={{
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: '0.85rem',
                  position: 'relative',
                  paddingLeft: '1rem',
                  borderLeft: '2px solid var(--primary-border)',
                }}
              >
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <span style={{ fontWeight: 700, fontSize: '13px', color: 'var(--text-primary)' }}>
                      {event.action}
                    </span>
                    <span style={{ fontSize: '11px', color: 'var(--text-outline)' }}>
                      {formatDate(event.createdAt)}
                    </span>
                  </div>
                  <p style={{ fontSize: '12.5px', color: 'var(--text-secondary)', marginTop: '0.25rem' }}>
                    {event.description || 'Status update logged.'}
                  </p>
                  {(event.previousStatus || event.newStatus) && (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginTop: '0.35rem' }}>
                      {event.previousStatus && (
                        <Badge variant={event.previousStatus}>{event.previousStatus}</Badge>
                      )}
                      <Icon name="arrow_forward" size={14} color="var(--text-outline)" />
                      {event.newStatus && (
                        <Badge variant={event.newStatus}>{event.newStatus}</Badge>
                      )}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </Modal>

    </AppShell>
  );
}

export default AssetsPageContainer;
