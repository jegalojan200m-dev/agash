'use client';

import React from 'react';
import { Icon } from '../Icon';

export interface Column<T> {
  key: string;
  header: string;
  render?: (item: T) => React.ReactNode;
  width?: string;
  align?: 'left' | 'center' | 'right';
  sortable?: boolean;
}

export interface TableProps<T> {
  columns: Column<T>[];
  data: T[];
  keyExtractor: (item: T) => string;
  isLoading?: boolean;
  emptyMessage?: string;
  emptyAction?: React.ReactNode;
  onRowClick?: (item: T) => void;
  sortField?: string;
  sortOrder?: 'asc' | 'desc';
  onSort?: (field: string) => void;
}

export function Table<T>({
  columns,
  data,
  keyExtractor,
  isLoading = false,
  emptyMessage = 'No matching records in ledger',
  emptyAction,
  onRowClick,
  sortField,
  sortOrder,
  onSort,
}: TableProps<T>) {
  return (
    <div
      className="table-container"
      style={{
        borderRadius: '16px',
        overflow: 'hidden',
        border: '1px solid var(--border-glass)',
        boxShadow: 'var(--shadow-glass)',
        background: '#ffffff',
      }}
    >
      <table className="data-table" style={{ borderCollapse: 'separate', borderSpacing: 0, width: '100%' }}>
        <thead>
          <tr>
            {columns.map((col, idx) => {
              const isSortable = !!col.sortable && !!onSort;
              const isCurrentSort = sortField === col.key;

              return (
                <th
                  key={col.key}
                  onClick={() => isSortable && onSort(col.key)}
                  role={isSortable ? 'button' : undefined}
                  tabIndex={isSortable ? 0 : undefined}
                  aria-sort={
                    isCurrentSort ? (sortOrder === 'asc' ? 'ascending' : 'descending') : undefined
                  }
                  style={{
                    width: col.width,
                    textAlign: col.align || 'left',
                    background: 'rgba(248, 250, 252, 0.95)',
                    padding: '0.875rem 1.15rem',
                    fontSize: '11px',
                    fontWeight: 700,
                    color: isCurrentSort ? 'var(--primary)' : 'var(--text-muted)',
                    borderBottom: '1px solid var(--border-subtle)',
                    borderTopLeftRadius: idx === 0 ? '16px' : undefined,
                    borderTopRightRadius: idx === columns.length - 1 ? '16px' : undefined,
                    textTransform: 'uppercase',
                    letterSpacing: '0.06em',
                    cursor: isSortable ? 'pointer' : 'default',
                    userSelect: 'none',
                    transition: 'color 0.15s ease, background-color 0.15s ease',
                  }}
                  onKeyDown={(e) => {
                    if (isSortable && (e.key === 'Enter' || e.key === ' ')) {
                      e.preventDefault();
                      onSort(col.key);
                    }
                  }}
                >
                  <div
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '0.35rem',
                      justifyContent:
                        col.align === 'right'
                          ? 'flex-end'
                          : col.align === 'center'
                          ? 'center'
                          : 'flex-start',
                      width: '100%',
                    }}
                  >
                    <span>{col.header}</span>
                    {isSortable && (
                      <span
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          opacity: isCurrentSort ? 1 : 0.45,
                          transition: 'opacity 0.15s ease',
                        }}
                      >
                        {isCurrentSort ? (
                          sortOrder === 'asc' ? (
                            <Icon name="arrow_upward" size={13} color="var(--primary)" />
                          ) : (
                            <Icon name="arrow_downward" size={13} color="var(--primary)" />
                          )
                        ) : (
                          <Icon name="unfold_more" size={13} color="var(--text-outline)" />
                        )}
                      </span>
                    )}
                  </div>
                </th>
              );
            })}
          </tr>
        </thead>
        <tbody>
          {isLoading ? (
            <tr>
              <td
                colSpan={columns.length}
                style={{ textAlign: 'center', padding: '3.5rem 1rem', color: 'var(--text-muted)' }}
              >
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '0.75rem' }}>
                  <svg
                    className="animate-spin"
                    width="26"
                    height="26"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="var(--primary)"
                    strokeWidth="2.5"
                  >
                    <path d="M21 12a9 9 0 1 1-6.219-8.56" />
                  </svg>
                  <span style={{ fontSize: '13px', fontWeight: 500, color: 'var(--text-secondary)' }}>
                    Synchronizing ledger records...
                  </span>
                </div>
              </td>
            </tr>
          ) : data.length === 0 ? (
            <tr>
              <td
                colSpan={columns.length}
                style={{ textAlign: 'center', padding: '4rem 1.5rem', color: 'var(--text-muted)' }}
              >
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.85rem' }}>
                  <div
                    style={{
                      width: '54px',
                      height: '54px',
                      borderRadius: '16px',
                      background: '#f1f5f9',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: 'var(--text-outline)',
                    }}
                  >
                    <Icon name="search_off" size={28} color="var(--text-outline)" />
                  </div>
                  <div>
                    <div style={{ fontSize: '14px', fontWeight: 600, color: 'var(--text-primary)' }}>
                      {emptyMessage}
                    </div>
                    <div style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '0.2rem' }}>
                      Try adjusting your search criteria or clearing filters.
                    </div>
                  </div>
                  {emptyAction && <div style={{ marginTop: '0.5rem' }}>{emptyAction}</div>}
                </div>
              </td>
            </tr>
          ) : (
            data.map((item, idx) => (
              <tr
                key={keyExtractor(item)}
                onClick={() => onRowClick && onRowClick(item)}
                style={{
                  cursor: onRowClick ? 'pointer' : 'default',
                  background: idx % 2 === 0 ? 'rgba(248, 250, 252, 0.5)' : '#ffffff',
                  transition: 'background 0.15s ease',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.background = 'rgba(236, 253, 245, 0.45)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.background = idx % 2 === 0 ? 'rgba(248, 250, 252, 0.5)' : '#ffffff';
                }}
              >
                {columns.map((col) => (
                  <td
                    key={col.key}
                    style={{
                      width: col.width,
                      textAlign: col.align || 'left',
                      padding: '0.875rem 1.15rem',
                      borderBottom: '1px solid var(--border-subtle)',
                      verticalAlign: 'middle',
                    }}
                  >
                    {col.render ? col.render(item) : (item as any)[col.key] ?? '—'}
                  </td>
                ))}
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}

export default Table;
