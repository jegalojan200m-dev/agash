'use client';

import React from 'react';
import { Button } from '../Button';

export interface PaginationProps {
  page: number;
  totalPages: number;
  totalItems?: number;
  onPageChange: (page: number) => void;
  limit?: number;
}

export function Pagination({
  page,
  totalPages,
  totalItems,
  onPageChange,
  limit,
}: PaginationProps) {
  if (totalPages <= 1 && !totalItems) return null;

  const startItem = limit ? (page - 1) * limit + 1 : undefined;
  const endItem = limit && totalItems ? Math.min(page * limit, totalItems) : undefined;

  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '1rem 0.5rem',
        marginTop: '0.75rem',
        flexWrap: 'wrap',
        gap: '0.75rem',
      }}
    >
      <div style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
        {totalItems !== undefined && startItem && endItem ? (
          <span>
            Showing <strong style={{ color: 'var(--text-primary)' }}>{startItem}</strong> to{' '}
            <strong style={{ color: 'var(--text-primary)' }}>{endItem}</strong> of{' '}
            <strong style={{ color: 'var(--text-primary)' }}>{totalItems}</strong> results
          </span>
        ) : (
          <span>
            Page <strong style={{ color: 'var(--text-primary)' }}>{page}</strong> of{' '}
            <strong style={{ color: 'var(--text-primary)' }}>{Math.max(totalPages, 1)}</strong>
          </span>
        )}
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
        <Button
          variant="secondary"
          size="sm"
          onClick={() => onPageChange(page - 1)}
          disabled={page <= 1}
        >
          Previous
        </Button>
        <span
          style={{
            padding: '0.25rem 0.75rem',
            fontSize: '0.875rem',
            fontWeight: 600,
            background: 'var(--bg-surface-elevated)',
            border: '1px solid var(--border-subtle)',
            borderRadius: 'var(--radius-sm)',
          }}
        >
          {page} / {Math.max(totalPages, 1)}
        </span>
        <Button
          variant="secondary"
          size="sm"
          onClick={() => onPageChange(page + 1)}
          disabled={page >= totalPages}
        >
          Next
        </Button>
      </div>
    </div>
  );
}

export default Pagination;
