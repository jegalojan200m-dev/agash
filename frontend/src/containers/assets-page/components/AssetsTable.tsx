'use client';

import React from 'react';
import { FaRegEdit, FaHistory, FaRegEye } from 'react-icons/fa';
import { Table, Column } from '../../../components/Table';
import { Badge } from '../../../components/Badge';
import { Icon } from '../../../components/Icon';
import { Asset } from '../../../types/asset.types';

export interface AssetsTableProps {
  assets: Asset[];
  isLoading: boolean;
  canEdit?: boolean;
  onEdit: (asset: Asset) => void;
  onViewHistory: (asset: Asset) => void;
  onViewDetails?: (asset: Asset) => void;
}

const getCategoryIcon = (categoryName?: string) => {
  const name = (categoryName || '').toLowerCase();
  if (name.includes('laptop') || name.includes('macbook') || name.includes('thinkpad')) return 'laptop_mac';
  if (name.includes('monitor') || name.includes('screen') || name.includes('display')) return 'desktop_windows';
  if (name.includes('phone') || name.includes('mobile')) return 'smartphone';
  if (name.includes('server') || name.includes('workstation')) return 'dns';
  if (name.includes('accessory') || name.includes('keyboard') || name.includes('mouse')) return 'keyboard';
  return 'devices';
};

export function AssetsTable({
  assets,
  isLoading,
  canEdit = true,
  onEdit,
  onViewHistory,
  onViewDetails,
}: AssetsTableProps) {
  const columns: Column<Asset>[] = [
    {
      key: 'name',
      header: 'Device & Hardware Model',
      width: '35%',
      render: (item: Asset) => {
        const icon = getCategoryIcon(item.category?.name);
        return (
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
            <div
              style={{
                width: '38px',
                height: '38px',
                borderRadius: '10px',
                background: '#f8fafc',
                border: '1px solid var(--border-subtle)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: 'var(--primary)',
                flexShrink: 0,
                boxShadow: 'var(--shadow-xs)',
              }}
            >
              <Icon name={icon} size={20} color="var(--primary)" />
            </div>
            <div style={{ minWidth: 0 }}>
              <div
                className="font-headline"
                style={{ fontSize: '13.5px', fontWeight: 700, color: 'var(--text-primary)', lineHeight: 1.25 }}
              >
                {item.name}
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginTop: '3px' }}>
                <span
                  style={{
                    fontFamily: 'var(--font-mono)',
                    fontSize: '11px',
                    fontWeight: 700,
                    color: 'var(--primary)',
                    background: '#ecfdf5',
                    border: '1px solid #a7f3d0',
                    padding: '1px 5px',
                    borderRadius: '4px',
                    whiteSpace: 'nowrap',
                    flexShrink: 0,
                  }}
                >
                  {item.assetCode}
                </span>
                <span style={{ fontSize: '11px', color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>
                  {item.category?.name || 'Hardware'}
                </span>
              </div>
            </div>
          </div>
        );
      },
    },
    {
      key: 'serialNumber',
      header: 'Serial Number',
      width: '18%',
      render: (item) => (
        <span className="serial-pill" style={{ whiteSpace: 'nowrap' }}>
          <Icon name="tag" size={13} color="var(--text-outline)" />
          {item.serialNumber || '—'}
        </span>
      ),
    },
    {
      key: 'assignedTo',
      header: 'Custody / Location',
      width: '20%',
      render: (item) => {
        const activeAssignment =
          item.status === 'ASSIGNED'
            ? item.assignments?.find((a) => a.status === 'ACTIVE') || item.currentAssignment
            : null;
        if (activeAssignment?.employee) {
          const emp = activeAssignment.employee;
          return (
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
              <div className="avatar-circle">
                {emp.firstName ? emp.firstName.charAt(0).toUpperCase() : 'E'}
              </div>
              <div>
                <div style={{ fontWeight: 700, color: 'var(--text-primary)', fontSize: '13px', lineHeight: 1.2, whiteSpace: 'nowrap' }}>
                  {emp.firstName} {emp.lastName}
                </div>
                <div style={{ fontSize: '11.5px', color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>
                  {emp.department || 'Active Custodian'}
                </div>
              </div>
            </div>
          );
        }
        return (
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '5px',
              padding: '3px 8px',
              borderRadius: '6px',
              background: '#f1f5f9',
              color: 'var(--text-secondary)',
              fontSize: '11.5px',
              fontWeight: 600,
              whiteSpace: 'nowrap',
            }}
          >
            <Icon name="warehouse" size={15} color="var(--primary)" />
            <span>HQ Storage Depot</span>
          </div>
        );
      },
    },
    {
      key: 'status',
      header: 'Status',
      width: '16%',
      render: (item) => <Badge variant={item.status}>{item.status.replace(/_/g, ' ')}</Badge>,
    },
    {
      key: 'actions',
      header: 'Actions',
      width: '11%',
      align: 'right',
      render: (item) => (
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: '0.85rem' }}>
          {onViewDetails && (
            <button
              onClick={() => onViewDetails(item)}
              title="View Asset Details"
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
                e.currentTarget.style.color = '#2563eb';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = 'scale(1)';
                e.currentTarget.style.color = '#475569';
              }}
            >
              <FaRegEye size={17} />
            </button>
          )}
          {canEdit && (
            <button
              onClick={() => onEdit(item)}
              title="Edit Asset"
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
          )}
          <button
            onClick={() => onViewHistory(item)}
            title="Lifecycle Audit Timeline"
            style={{
              background: 'none',
              border: 'none',
              cursor: 'pointer',
              padding: '6px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#2563eb',
              transition: 'transform 0.2s ease, color 0.2s ease',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = 'scale(1.25)';
              e.currentTarget.style.color = '#1d4ed8';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = 'scale(1)';
              e.currentTarget.style.color = '#2563eb';
            }}
          >
            <FaHistory size={16} />
          </button>
        </div>
      ),
    },
  ];

  return (
    <Table
      columns={columns}
      data={assets}
      keyExtractor={(item) => item.id}
      isLoading={isLoading}
      emptyMessage="No hardware assets found matching the selected criteria."
    />
  );
}

export default AssetsTable;
