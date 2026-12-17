'use client';

import React from 'react';
import { AssetCategory } from '../../../types/category.types';
import { STATUS_OPTIONS } from '../utils/asset-filters';
import { Icon } from '../../../components/Icon';

export interface AssetFiltersProps {
  search: string;
  onSearchChange: (value: string) => void;
  status: string;
  onStatusChange: (status: string) => void;
  categoryId: string;
  onCategoryChange: (catId: string) => void;
  categories: AssetCategory[];
  onClearFilters: () => void;
  onAddNew?: () => void;
  totalCount?: number;
  availableCount?: number;
  assignedCount?: number;
  damagedCount?: number;
}

export function AssetFilters({
  search,
  onSearchChange,
  status,
  onStatusChange,
  categoryId,
  onCategoryChange,
  categories,
  onClearFilters,
  totalCount = 0,
  availableCount = 0,
  assignedCount = 0,
  damagedCount = 0,
}: AssetFiltersProps) {
  const categoryOptions = [
    { value: '', label: 'All Categories' },
    ...categories.map((c) => ({ value: c.id, label: c.name })),
  ];

  const statusOptions = [
    { value: '', label: 'All Statuses' },
    ...STATUS_OPTIONS,
  ];

  return (
    <div className="card" style={{ marginBottom: '1.5rem', padding: '1.25rem 1.5rem' }}>
      {/* Top Search & Select stack */}
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          gap: '0.85rem',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginBottom: '1rem',
        }}
      >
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
              pointerEvents: 'none',
            }}
          >
            <Icon name="search" size={17} color="var(--text-outline)" />
          </span>
          <input
            type="text"
            className="input-field"
            placeholder="Search by serial number, asset tag, model, or name..."
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            style={{ paddingLeft: '38px', paddingRight: '48px', background: '#ffffff', borderRadius: '10px' }}
          />
          {search && (
            <button
              onClick={() => onSearchChange('')}
              style={{
                position: 'absolute',
                right: '34px',
                top: '50%',
                transform: 'translateY(-50%)',
                background: 'none',
                border: 'none',
                cursor: 'pointer',
                color: 'var(--text-outline)',
                display: 'flex',
                alignItems: 'center',
                padding: '2px',
              }}
              title="Clear search"
            >
              <Icon name="close" size={15} />
            </button>
          )}
          <span
            style={{
              position: 'absolute',
              right: '10px',
              top: '50%',
              transform: 'translateY(-50%)',
              background: '#f1f5f9',
              color: 'var(--text-muted)',
              padding: '2px 5px',
              borderRadius: '4px',
              fontSize: '11px',
              fontFamily: 'var(--font-mono)',
              border: '1px solid var(--border-subtle)',
            }}
          >
            /
          </span>
        </div>

        {/* Dropdowns */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', flexWrap: 'wrap' }}>
          <select
            className="select-field"
            value={categoryId}
            onChange={(e) => onCategoryChange(e.target.value)}
            style={{ width: 'auto', minWidth: '160px', background: '#ffffff', borderRadius: '10px' }}
          >
            {categoryOptions.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>

          <select
            className="select-field"
            value={status}
            onChange={(e) => onStatusChange(e.target.value)}
            style={{ width: 'auto', minWidth: '150px', background: '#ffffff', borderRadius: '10px' }}
          >
            {statusOptions.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>

          <button
            onClick={onClearFilters}
            className="btn btn-secondary btn-sm"
            style={{ background: '#ffffff', borderRadius: '10px' }}
            title="Reset Filters"
          >
            <Icon name="filter_alt_off" size={16} />
            <span>Reset</span>
          </button>
        </div>
      </div>

      {/* Quick Pill Badges Segment */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '0.6rem',
          paddingTop: '0.75rem',
          borderTop: '1px solid var(--border-subtle)',
          overflowX: 'auto',
        }}
      >
        <span style={{ fontSize: '11.5px', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.04em', marginRight: '4px' }}>
          Filters:
        </span>
        <button
          onClick={() => onStatusChange('')}
          className={`filter-tab ${status === '' ? 'active' : ''}`}
        >
          <span>All Hardware</span>
          <span
            style={{
              padding: '1px 6px',
              borderRadius: '9999px',
              background: status === '' ? '#a7f3d0' : '#f1f5f9',
              color: status === '' ? '#064e3b' : 'var(--text-secondary)',
              fontSize: '11px',
              fontWeight: 700,
            }}
          >
            {totalCount}
          </span>
        </button>

        <button
          onClick={() => onStatusChange('AVAILABLE')}
          className={`filter-tab ${status === 'AVAILABLE' ? 'active' : ''}`}
        >
          <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#10b981' }} />
          <span>Available</span>
          <span
            style={{
              padding: '1px 6px',
              borderRadius: '9999px',
              background: '#ecfdf5',
              color: '#047857',
              fontSize: '11px',
              fontWeight: 700,
            }}
          >
            {availableCount}
          </span>
        </button>

        <button
          onClick={() => onStatusChange('ASSIGNED')}
          className={`filter-tab ${status === 'ASSIGNED' ? 'active' : ''}`}
        >
          <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#3b82f6' }} />
          <span>Assigned</span>
          <span
            style={{
              padding: '1px 6px',
              borderRadius: '9999px',
              background: '#eff6ff',
              color: '#1d4ed8',
              fontSize: '11px',
              fontWeight: 700,
            }}
          >
            {assignedCount}
          </span>
        </button>

        <button
          onClick={() => onStatusChange('DAMAGED')}
          className={`filter-tab ${status === 'DAMAGED' ? 'active' : ''}`}
        >
          <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#ef4444' }} />
          <span>Damaged / Maint.</span>
          <span
            style={{
              padding: '1px 6px',
              borderRadius: '9999px',
              background: '#fef2f2',
              color: '#b91c1c',
              fontSize: '11px',
              fontWeight: 700,
            }}
          >
            {damagedCount}
          </span>
        </button>
      </div>
    </div>
  );
}

export default AssetFilters;
