'use client';

import React, { useState, useEffect } from 'react';
import { FaRegEdit } from 'react-icons/fa';
import { AppShell } from '../../components/AppShell';
import { Table, Column } from '../../components/Table';
import { Button } from '../../components/Button';
import { Input } from '../../components/Input';
import { Modal } from '../../components/Modal';
import { Icon } from '../../components/Icon';
import { authService } from '../../services/auth/auth.service';
import { UserProfile } from '../../types/auth.types';
import { useCategoriesPage } from './hooks/useCategoriesPage';
import { AssetCategory } from '../../types/category.types';

export function CategoriesPageContainer() {
  const [user, setUser] = useState<UserProfile | null>(null);

  useEffect(() => {
    const sessionUser = authService.getCurrentSessionUser();
    if (sessionUser) {
      setUser(sessionUser);
    } else {
      authService.getCurrentUser().then(setUser).catch(() => {});
    }
  }, []);

  const isAdmin = user?.role === 'ADMIN';

  const {
    categories,
    loading,
    actionLoading,
    error,
    setError,
    isCreateOpen,
    isEditOpen,
    activeCategory,
    setIsCreateOpen,
    setIsEditOpen,
    setActiveCategory,
    handleCreateCategory,
    handleUpdateCategory,
  } = useCategoriesPage();

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [searchQuery, setSearchQuery] = useState('');

  const filteredCategories = categories.filter((c) => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase().trim();
    return (
      c.name.toLowerCase().includes(q) ||
      (c.description && c.description.toLowerCase().includes(q))
    );
  });

  const columns: Column<AssetCategory>[] = [
    {
      key: 'name',
      header: 'Category Name',
      width: '28%',
      render: (cat) => (
        <div style={{ fontWeight: 700, color: 'var(--text-primary)', fontSize: '0.925rem' }}>
          {cat.name}
        </div>
      ),
    },
    {
      key: 'description',
      header: 'Description',
      width: '46%',
      render: (cat) => (
        <span style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', lineHeight: 1.4 }}>
          {cat.description || '—'}
        </span>
      ),
    },
    {
      key: 'assetCount',
      header: 'Active Stock',
      width: '18%',
      render: (cat) => {
        const count = cat._count?.assets ?? 0;
        const isNonZero = count > 0;
        return (
          <span
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '6px',
              width: '120px',
              minWidth: '120px',
              padding: '0.35rem 0.75rem',
              borderRadius: '9999px',
              background: isNonZero ? '#ecfdf5' : '#f8fafc',
              border: `1px solid ${isNonZero ? '#a7f3d0' : '#e2e8f0'}`,
              color: isNonZero ? '#059669' : '#64748b',
              fontSize: '12px',
              fontWeight: 700,
              letterSpacing: '0.02em',
              whiteSpace: 'nowrap',
              boxSizing: 'border-box',
              boxShadow: '0 1px 2px rgba(15, 23, 42, 0.04)',
            }}
          >
            <Icon
              name={isNonZero ? 'inventory_2' : 'inventory'}
              size={14}
              color={isNonZero ? '#059669' : '#94a3b8'}
            />
            <span>
              {count} {count === 1 ? 'asset' : 'assets'}
            </span>
          </span>
        );
      },
    },
    ...(isAdmin
      ? [
          {
            key: 'actions',
            header: 'Actions',
            align: 'right' as const,
            width: '8%',
            render: (cat: AssetCategory) => (
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end' }}>
                <button
                  onClick={() => {
                    setActiveCategory(cat);
                    setName(cat.name);
                    setDescription(cat.description || '');
                    setIsEditOpen(true);
                  }}
                  title="Edit Category"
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
        ]
      : []),
  ];

  return (
    <AppShell
      title="Asset Categories"
      description="Define equipment classifications, taxonomy, and asset grouping models."
      actions={
        isAdmin ? (
          <Button
            variant="primary"
            onClick={() => {
              setName('');
              setDescription('');
              setIsCreateOpen(true);
            }}
            icon={
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <line x1="12" y1="5" x2="12" y2="19" />
                <line x1="5" y1="12" x2="19" y2="12" />
              </svg>
            }
          >
            Create Category
          </Button>
        ) : null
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

      {/* Search Bar Only (as requested) */}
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
        <div style={{ position: 'relative', flex: 1, maxWidth: '420px', minWidth: '240px' }}>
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
            placeholder="Search category by name or description..."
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

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
            Showing {filteredCategories.length} of {categories.length} categories
          </span>
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="btn btn-ghost btn-sm"
              style={{ color: 'var(--text-muted)', fontSize: '12px' }}
            >
              <Icon name="refresh" size={14} />
              <span>Reset Search</span>
            </button>
          )}
        </div>
      </div>

      <Table
        columns={columns}
        data={filteredCategories}
        keyExtractor={(item) => item.id}
        isLoading={loading}
        emptyMessage="No equipment categories match your search"
      />

      {/* Create Modal */}
      <Modal
        isOpen={isCreateOpen}
        onClose={() => {
          setIsCreateOpen(false);
          setError(null);
        }}
        title="Add Equipment Category"
        maxWidth="500px"
        error={isCreateOpen ? error : null}
        footer={
          <>
            <Button variant="ghost" onClick={() => setIsCreateOpen(false)} disabled={actionLoading}>
              Cancel
            </Button>
            <Button
              variant="primary"
              onClick={() => handleCreateCategory({ name: name.trim(), description: description.trim() || undefined })}
              isLoading={actionLoading}
              disabled={!name.trim()}
            >
              Save Category
            </Button>
          </>
        }
      >
        <Input
          label="Category Name"
          required
          placeholder="e.g. Laptop, Server, Display Monitor"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
        <div className="form-group">
          <label className="form-label">Description</label>
          <textarea
            className="input-field"
            rows={3}
            placeholder="Type or purpose of this category equipment..."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
        </div>
      </Modal>

      {/* Edit Modal */}
      <Modal
        isOpen={isEditOpen}
        onClose={() => {
          setIsEditOpen(false);
          setError(null);
        }}
        title={`Edit Category: ${activeCategory?.name || ''}`}
        maxWidth="500px"
        error={isEditOpen ? error : null}
        footer={
          <>
            <Button variant="ghost" onClick={() => setIsEditOpen(false)} disabled={actionLoading}>
              Cancel
            </Button>
            <Button
              variant="primary"
              onClick={() =>
                activeCategory &&
                handleUpdateCategory(activeCategory.id, {
                  name: name.trim(),
                  description: description.trim() || undefined,
                })
              }
              isLoading={actionLoading}
              disabled={!name.trim()}
            >
              Save Changes
            </Button>
          </>
        }
      >
        <Input
          label="Category Name"
          required
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
        <div className="form-group">
          <label className="form-label">Description</label>
          <textarea
            className="input-field"
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
        </div>
      </Modal>

    </AppShell>
  );
}

export default CategoriesPageContainer;
