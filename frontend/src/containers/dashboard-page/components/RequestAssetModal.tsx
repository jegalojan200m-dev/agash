'use client';

import React, { useState, useEffect } from 'react';
import { Modal } from '../../../components/Modal';
import { Button } from '../../../components/Button';
import { Select } from '../../../components/Select';
import { Icon } from '../../../components/Icon';
import { AssetCategory } from '../../../types/category.types';
import { categoriesService } from '../../../services/categories/categories.service';
import { assetRequestsService } from '../../../services/asset-requests/asset-requests.service';

interface RequestAssetModalProps {
  isOpen: boolean;
  onClose: () => void;
  employeeEmail?: string;
  onSuccess: () => void;
}

export function RequestAssetModal({
  isOpen,
  onClose,
  employeeEmail,
  onSuccess,
}: RequestAssetModalProps) {
  const [categories, setCategories] = useState<AssetCategory[]>([]);
  const [selectedCategoryId, setSelectedCategoryId] = useState('');
  const [reason, setReason] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function loadCategories() {
      try {
        const cats = await categoriesService.getCategories();
        setCategories(cats);
        if (cats.length > 0 && !selectedCategoryId) {
          setSelectedCategoryId(cats[0].id);
        }
      } catch (err) {
        console.error('Failed to load categories', err);
      }
    }
    if (isOpen) {
      loadCategories();
      setReason('');
      setError(null);
    }
  }, [isOpen]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCategoryId) {
      setError('Please select a hardware category');
      return;
    }
    if (!reason.trim()) {
      setError('Please enter a business justification or purpose for the requested asset');
      return;
    }

    setLoading(true);
    setError(null);
    try {
      await assetRequestsService.createRequest({
        type: 'NEW_ASSET',
        categoryId: selectedCategoryId,
        reason: reason.trim(),
        employeeEmail,
      });
      onSuccess();
      onClose();
    } catch (err: any) {
      setError(err?.message || 'Failed to submit asset request');
    } finally {
      setLoading(false);
    }
  };

  const categoryOptions = categories.map((c) => ({
    value: c.id,
    label: c.name,
  }));

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.625rem' }}>
          <Icon name="add_to_queue" size={20} color="var(--primary)" />
          <span>Request Hardware Equipment</span>
        </div>
      }
      maxWidth="540px"
      footer={
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: '0.75rem', width: '100%' }}>
          <Button variant="ghost" onClick={onClose} disabled={loading}>
            Cancel
          </Button>
          <Button variant="primary" onClick={handleSubmit} isLoading={loading}>
            Submit Request
          </Button>
        </div>
      }
    >
      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
        {error && (
          <div
            style={{
              padding: '0.75rem 1rem',
              borderRadius: '8px',
              background: 'var(--error-bg)',
              border: '1px solid var(--error-border)',
              color: 'var(--error)',
              fontSize: '12.5px',
            }}
          >
            {error}
          </div>
        )}

        <div
          style={{
            padding: '0.85rem 1rem',
            borderRadius: '10px',
            background: '#eff6ff',
            border: '1px solid #bfdbfe',
            fontSize: '12.5px',
            color: '#1e40af',
            display: 'flex',
            alignItems: 'flex-start',
            gap: '0.65rem',
            lineHeight: 1.4,
          }}
        >
          <Icon name="info" size={18} color="#2563eb" />
          <span>
            <strong>Equipment Request Policy:</strong> You select the equipment category needed. The IT Asset Manager reviews stock availability and provisions the optimal hardware model and serial tag to your care.
          </span>
        </div>

        <div>
          <Select
            label="Equipment Category"
            options={categoryOptions}
            value={selectedCategoryId}
            onChange={(e) => setSelectedCategoryId(e.target.value)}
            required
          />
        </div>

        <div className="form-group">
          <label
            className="form-label"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.45rem',
              fontSize: '12.5px',
              fontWeight: 600,
              color: 'var(--text-secondary)',
              marginBottom: '0.4rem',
            }}
          >
            <Icon name="notes" size={15} color="var(--primary)" />
            <span>Business Justification &amp; Requirement Notes *</span>
          </label>
          <textarea
            required
            rows={3}
            placeholder="Explain why you require this equipment (e.g. multi-display architecture workstation, specialized testing hardware)..."
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            className="input-field"
            style={{
              width: '100%',
              padding: '0.75rem 0.9rem',
              borderRadius: '10px',
              fontSize: '13px',
              borderColor: 'var(--border-default)',
              boxShadow: 'inset 0 1px 2px rgba(15, 23, 42, 0.04)',
              outline: 'none',
              fontFamily: 'inherit',
            }}
          />
        </div>
      </form>
    </Modal>
  );
}

export default RequestAssetModal;
