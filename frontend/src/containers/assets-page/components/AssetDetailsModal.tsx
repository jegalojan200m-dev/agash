'use client';

import React from 'react';
import { Modal } from '../../../components/Modal';
import { Button } from '../../../components/Button';
import { Badge } from '../../../components/Badge';
import { Icon } from '../../../components/Icon';
import { Asset } from '../../../types/asset.types';
import { formatDate } from '../utils/asset-filters';
import { FaRegEdit, FaHistory } from 'react-icons/fa';

export interface AssetDetailsModalProps {
  isOpen: boolean;
  onClose: () => void;
  asset: Asset | null;
  onEdit?: (asset: Asset) => void;
  onViewHistory?: (asset: Asset) => void;
}

export function AssetDetailsModal({
  isOpen,
  onClose,
  asset,
  onEdit,
  onViewHistory,
}: AssetDetailsModalProps) {
  if (!asset) return null;

  const activeAssignment =
    asset.currentAssignment ||
    asset.assignments?.find((a) => a.status === 'ACTIVE') ||
    asset.assignments?.[0];
  const employee = activeAssignment?.employee;

  // Calculate warranty status
  let warrantyLabel = 'No Warranty Specified';
  let isWarrantyActive = false;
  if (asset.warrantyExpiryDate) {
    const expiry = new Date(asset.warrantyExpiryDate);
    const today = new Date();
    isWarrantyActive = expiry >= today;
    warrantyLabel = isWarrantyActive
      ? `Active (Expires ${formatDate(asset.warrantyExpiryDate)})`
      : `Expired on ${formatDate(asset.warrantyExpiryDate)}`;
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.625rem' }}>
          <Icon name="devices" size={20} color="var(--primary)" />
          <span>Asset Specifications &amp; Procurement Details</span>
        </div>
      }
      maxWidth="720px"
      footer={
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%' }}>
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            {onEdit && (
              <Button
                variant="secondary"
                onClick={() => {
                  onClose();
                  onEdit(asset);
                }}
                icon={<FaRegEdit size={14} />}
              >
                Edit Asset
              </Button>
            )}
            {onViewHistory && (
              <Button
                variant="ghost"
                onClick={() => {
                  onClose();
                  onViewHistory(asset);
                }}
                icon={<FaHistory size={14} />}
              >
                Audit History
              </Button>
            )}
          </div>
          <Button variant="primary" onClick={onClose}>
            Close
          </Button>
        </div>
      }
    >
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
        {/* Header Banner */}
        <div
          style={{
            padding: '1.25rem',
            borderRadius: '12px',
            background: 'linear-gradient(135deg, rgba(238, 242, 255, 0.7), rgba(248, 250, 252, 0.9))',
            border: '1px solid var(--border-subtle, #e2e8f0)',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-start',
            flexWrap: 'wrap',
            gap: '1rem',
          }}
        >
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.625rem', flexWrap: 'wrap' }}>
              <span
                style={{
                  fontFamily: 'var(--font-mono)',
                  fontSize: '12px',
                  fontWeight: 800,
                  color: 'var(--primary, #2563eb)',
                  background: '#eff6ff',
                  border: '1px solid #bfdbfe',
                  padding: '2px 8px',
                  borderRadius: '6px',
                }}
              >
                {asset.assetCode}
              </span>
              <span
                style={{
                  fontSize: '12px',
                  fontWeight: 600,
                  color: 'var(--text-secondary, #475569)',
                  background: '#f1f5f9',
                  padding: '2px 8px',
                  borderRadius: '6px',
                }}
              >
                {asset.category?.name || 'Device'}
              </span>
            </div>
            <h2
              className="font-headline"
              style={{
                fontSize: '20px',
                fontWeight: 800,
                color: 'var(--text-primary, #0f172a)',
                margin: '0.5rem 0 0 0',
              }}
            >
              {asset.name}
            </h2>
            <div style={{ fontSize: '13px', color: 'var(--text-muted, #64748b)', marginTop: '0.2rem' }}>
              {asset.brand ? `${asset.brand} ` : ''}
              {asset.model ? `• ${asset.model}` : ''}
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '0.4rem' }}>
            <Badge variant={asset.status}>{asset.status.replace(/_/g, ' ')}</Badge>
            <span
              style={{
                fontSize: '11px',
                fontWeight: 600,
                color: 'var(--text-secondary, #64748b)',
                textTransform: 'uppercase',
                letterSpacing: '0.04em',
              }}
            >
              Condition: <strong style={{ color: 'var(--text-primary)' }}>{asset.condition}</strong>
            </span>
          </div>
        </div>

        {/* Procurement & Financial Telemetry Cards */}
        <div>
          <h3
            style={{
              fontSize: '12.5px',
              fontWeight: 700,
              textTransform: 'uppercase',
              letterSpacing: '0.05em',
              color: 'var(--text-muted, #64748b)',
              marginBottom: '0.625rem',
            }}
          >
            Procurement &amp; Financial Information
          </h3>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
              gap: '0.875rem',
            }}
          >
            {/* Purchase Price */}
            <div
              style={{
                padding: '1rem',
                borderRadius: '10px',
                background: '#f0fdf4',
                border: '1px solid #bbf7d0',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: '#166534', fontSize: '11.5px', fontWeight: 600 }}>
                <Icon name="payments" size={16} color="#166534" />
                <span>Purchase Price</span>
              </div>
              <div
                style={{
                  fontSize: '22px',
                  fontWeight: 800,
                  color: '#15803d',
                  marginTop: '0.35rem',
                  fontFamily: 'var(--font-mono, monospace)',
                }}
              >
                {asset.purchasePrice !== null && asset.purchasePrice !== undefined
                  ? `Rs. ${Number(asset.purchasePrice).toLocaleString('en-LK')}`
                  : '—'}
              </div>
              <div style={{ fontSize: '11px', color: '#166534', marginTop: '0.2rem' }}>
                Asset Acquisition Cost
              </div>
            </div>

            {/* Purchase Date */}
            <div
              style={{
                padding: '1rem',
                borderRadius: '10px',
                background: '#f8fafc',
                border: '1px solid #e2e8f0',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: 'var(--text-secondary, #475569)', fontSize: '11.5px', fontWeight: 600 }}>
                <Icon name="calendar_today" size={16} color="var(--primary)" />
                <span>Purchase Date</span>
              </div>
              <div
                style={{
                  fontSize: '18px',
                  fontWeight: 700,
                  color: 'var(--text-primary, #0f172a)',
                  marginTop: '0.35rem',
                }}
              >
                {formatDate(asset.purchaseDate)}
              </div>
              <div style={{ fontSize: '11px', color: 'var(--text-muted, #64748b)', marginTop: '0.2rem' }}>
                Procurement Timestamp
              </div>
            </div>

            {/* Warranty Status */}
            <div
              style={{
                padding: '1rem',
                borderRadius: '10px',
                background: isWarrantyActive ? '#eff6ff' : '#f8fafc',
                border: `1px solid ${isWarrantyActive ? '#bfdbfe' : '#e2e8f0'}`,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: isWarrantyActive ? '#1e40af' : 'var(--text-secondary)', fontSize: '11.5px', fontWeight: 600 }}>
                <Icon name={isWarrantyActive ? 'verified_user' : 'history_toggle_off'} size={16} color={isWarrantyActive ? '#2563eb' : 'var(--text-muted)'} />
                <span>Warranty Coverage</span>
              </div>
              <div
                style={{
                  fontSize: '14px',
                  fontWeight: 700,
                  color: isWarrantyActive ? '#1d4ed8' : 'var(--text-secondary)',
                  marginTop: '0.35rem',
                  lineHeight: 1.3,
                }}
              >
                {warrantyLabel}
              </div>
              <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '0.2rem' }}>
                Manufacturer Agreement
              </div>
            </div>
          </div>
        </div>

        {/* Specifications & Hardware Identity */}
        <div>
          <h3
            style={{
              fontSize: '12.5px',
              fontWeight: 700,
              textTransform: 'uppercase',
              letterSpacing: '0.05em',
              color: 'var(--text-muted, #64748b)',
              marginBottom: '0.625rem',
            }}
          >
            Hardware Identity &amp; Physical Specifications
          </h3>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: '1fr 1fr',
              gap: '0.75rem',
              background: '#ffffff',
              border: '1px solid var(--border-subtle, #e2e8f0)',
              borderRadius: '10px',
              padding: '1rem',
            }}
          >
            <div>
              <span style={{ fontSize: '11.5px', color: 'var(--text-muted)', fontWeight: 600 }}>Serial Number</span>
              <div style={{ fontFamily: 'var(--font-mono)', fontSize: '13.5px', fontWeight: 700, color: 'var(--text-primary)', marginTop: '2px' }}>
                {asset.serialNumber || '—'}
              </div>
            </div>

            <div>
              <span style={{ fontSize: '11.5px', color: 'var(--text-muted)', fontWeight: 600 }}>Manufacturer / Brand</span>
              <div style={{ fontSize: '13.5px', fontWeight: 600, color: 'var(--text-primary)', marginTop: '2px' }}>
                {asset.brand || '—'}
              </div>
            </div>

            <div>
              <span style={{ fontSize: '11.5px', color: 'var(--text-muted)', fontWeight: 600 }}>Model Specification</span>
              <div style={{ fontSize: '13.5px', fontWeight: 600, color: 'var(--text-primary)', marginTop: '2px' }}>
                {asset.model || '—'}
              </div>
            </div>

            <div>
              <span style={{ fontSize: '11.5px', color: 'var(--text-muted)', fontWeight: 600 }}>Category</span>
              <div style={{ fontSize: '13.5px', fontWeight: 600, color: 'var(--text-primary)', marginTop: '2px' }}>
                {asset.category?.name || '—'}
              </div>
            </div>
          </div>
        </div>

        {/* Current Custody Location */}
        <div>
          <h3
            style={{
              fontSize: '12.5px',
              fontWeight: 700,
              textTransform: 'uppercase',
              letterSpacing: '0.05em',
              color: 'var(--text-muted, #64748b)',
              marginBottom: '0.625rem',
            }}
          >
            Current Custody &amp; Physical Location
          </h3>

          <div
            style={{
              padding: '1rem',
              borderRadius: '10px',
              background: '#f8fafc',
              border: '1px solid var(--border-subtle, #e2e8f0)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: '0.75rem',
            }}
          >
            {employee ? (
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%', flexWrap: 'wrap', gap: '0.85rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
                  <div
                    style={{
                      width: '42px',
                      height: '42px',
                      borderRadius: '50%',
                      background: 'var(--primary-gradient, linear-gradient(135deg, #10b981 0%, #059669 100%))',
                      color: '#ffffff',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontWeight: 800,
                      fontSize: '15px',
                      flexShrink: 0,
                    }}
                  >
                    {employee.firstName ? employee.firstName.charAt(0).toUpperCase() : 'E'}
                  </div>
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
                      <span style={{ fontWeight: 800, fontSize: '14.5px', color: 'var(--text-primary)' }}>
                        {employee.firstName} {employee.lastName}
                      </span>
                      <span
                        style={{
                          fontSize: '11px',
                          fontWeight: 700,
                          color: '#1d4ed8',
                          background: '#eff6ff',
                          padding: '2px 8px',
                          borderRadius: '6px',
                          border: '1px solid #bfdbfe',
                        }}
                      >
                        In Employee Custody
                      </span>
                    </div>
                    <div style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '2px' }}>
                      <strong style={{ color: 'var(--text-secondary)' }}>{employee.employeeCode}</strong> • {employee.department || 'Employee'} {employee.designation ? `(${employee.designation})` : ''} • {employee.email}
                    </div>
                  </div>
                </div>

                {activeAssignment?.assignedAt && (
                  <div style={{ textAlign: 'right', fontSize: '12px' }}>
                    <span style={{ color: 'var(--text-muted)' }}>Assigned On: </span>
                    <span style={{ fontWeight: 700, color: 'var(--text-primary)' }}>
                      {formatDate(activeAssignment.assignedAt)}
                    </span>
                  </div>
                )}
              </div>
            ) : (
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                <div
                  style={{
                    width: '38px',
                    height: '38px',
                    borderRadius: '8px',
                    background: '#e0f2fe',
                    color: '#0284c7',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <Icon name="warehouse" size={20} color="#0284c7" />
                </div>
                <div>
                  <div style={{ fontWeight: 700, fontSize: '13.5px', color: 'var(--text-primary)' }}>
                    HQ Storage Depot
                  </div>
                  <div style={{ fontSize: '11.5px', color: 'var(--text-muted)' }}>
                    Unassigned • Stored in central IT depot and available for assignment
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Notes & Configuration */}
        {asset.notes && (
          <div>
            <h3
              style={{
                fontSize: '12.5px',
                fontWeight: 700,
                textTransform: 'uppercase',
                letterSpacing: '0.05em',
                color: 'var(--text-muted, #64748b)',
                marginBottom: '0.5rem',
              }}
            >
              Notes &amp; Configuration Details
            </h3>
            <div
              style={{
                padding: '0.875rem 1rem',
                borderRadius: '8px',
                background: '#ffffff',
                border: '1px solid var(--border-subtle, #e2e8f0)',
                fontSize: '13px',
                color: 'var(--text-secondary, #334155)',
                lineHeight: 1.5,
                whiteSpace: 'pre-wrap',
              }}
            >
              {asset.notes}
            </div>
          </div>
        )}
      </div>
    </Modal>
  );
}

export default AssetDetailsModal;
