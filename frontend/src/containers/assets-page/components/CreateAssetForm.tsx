'use client';

import React, { useState } from 'react';
import { Modal } from '../../../components/Modal';
import { Button } from '../../../components/Button';
import { Input } from '../../../components/Input';
import { Select } from '../../../components/Select';
import { CreateAssetPayload } from '../../../types/asset.types';
import { AssetCategory } from '../../../types/category.types';
import { CONDITION_OPTIONS, STATUS_OPTIONS } from '../utils/asset-filters';

export interface CreateAssetFormProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (payload: CreateAssetPayload) => Promise<boolean>;
  categories: AssetCategory[];
  isLoading: boolean;
  error?: string | null;
}

export function CreateAssetForm({
  isOpen,
  onClose,
  onSubmit,
  categories,
  isLoading,
  error,
}: CreateAssetFormProps) {
  const [formData, setFormData] = useState<Partial<CreateAssetPayload>>({
    assetCode: '',
    name: '',
    serialNumber: '',
    brand: '',
    model: '',
    categoryId: categories[0]?.id || '',
    condition: 'NEW',
    status: 'AVAILABLE',
    purchasePrice: undefined,
    purchaseDate: '',
    warrantyExpiryDate: '',
    notes: '',
  });

  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [submitError, setSubmitError] = useState<string | null>(null);

  // When form opens, auto-apply LAP- prefix if default category is Laptop
  React.useEffect(() => {
    if (isOpen) {
      setSubmitError(null);
      setFormErrors({});
      const initialCatId = formData.categoryId || categories[0]?.id || '';
      const selectedCat = categories.find((c) => c.id === initialCatId);
      const isLaptop = selectedCat?.name?.toLowerCase().includes('laptop');
      if (isLaptop && (!formData.assetCode || !formData.assetCode.startsWith('LAP-'))) {
        setFormData((prev) => ({
          ...prev,
          categoryId: initialCatId,
          assetCode: prev.assetCode ? `LAP-${prev.assetCode.replace(/^[A-Za-z]+-?/, '')}` : 'LAP-',
        }));
      }
    }
  }, [isOpen, categories]);

  const handleCategoryChange = (selectedCategoryId: string) => {
    const selectedCat = categories.find((c) => c.id === selectedCategoryId);
    const isLaptop = selectedCat?.name?.toLowerCase().includes('laptop');

    setFormData((prev) => {
      let code = prev.assetCode || '';
      if (isLaptop) {
        if (!code.startsWith('LAP-')) {
          const digits = code.replace(/^[A-Za-z]+-?/, '');
          code = digits ? `LAP-${digits}` : 'LAP-';
        }
      }
      return {
        ...prev,
        categoryId: selectedCategoryId,
        assetCode: code,
      };
    });

    if (formErrors.categoryId) {
      setFormErrors((prev) => {
        const next = { ...prev };
        delete next.categoryId;
        return next;
      });
    }
    setSubmitError(null);
  };

  const validate = (): boolean => {
    const errs: Record<string, string> = {};
    if (!formData.categoryId) errs.categoryId = 'Category is required';
    if (!formData.assetCode?.trim()) errs.assetCode = 'Asset code is required';
    if (!formData.name?.trim()) errs.name = 'Asset name is required';
    if (!formData.serialNumber?.trim()) errs.serialNumber = 'Serial number is required';
    if (formData.purchaseDate && formData.warrantyExpiryDate) {
      if (formData.warrantyExpiryDate < formData.purchaseDate) {
        errs.warrantyExpiryDate = 'Warranty expiry date cannot be earlier than purchase date';
      }
    }
    setFormErrors(errs);
    if (Object.keys(errs).length > 0) {
      const firstError = Object.values(errs)[0];
      setSubmitError(firstError);
      return false;
    }
    setSubmitError(null);
    return true;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    setSubmitError(null);

    const payload: CreateAssetPayload = {
      assetCode: formData.assetCode!.trim(),
      name: formData.name!.trim(),
      serialNumber: formData.serialNumber!.trim(),
      categoryId: formData.categoryId!,
      brand: formData.brand?.trim() || undefined,
      model: formData.model?.trim() || undefined,
      condition: formData.condition || 'NEW',
      status: formData.status || 'AVAILABLE',
      purchasePrice: formData.purchasePrice ? Number(formData.purchasePrice) : undefined,
      purchaseDate: formData.purchaseDate ? new Date(formData.purchaseDate).toISOString() : undefined,
      warrantyExpiryDate: formData.warrantyExpiryDate
        ? new Date(formData.warrantyExpiryDate).toISOString()
        : undefined,
      notes: formData.notes?.trim() || undefined,
    };

    try {
      const success = await onSubmit(payload);
      if (success) {
        setFormData({
          assetCode: '',
          name: '',
          serialNumber: '',
          brand: '',
          model: '',
          categoryId: categories[0]?.id || '',
          condition: 'NEW',
          status: 'AVAILABLE',
          purchasePrice: undefined,
          purchaseDate: '',
          warrantyExpiryDate: '',
          notes: '',
        });
        setFormErrors({});
        setSubmitError(null);
      }
    } catch (err: any) {
      setSubmitError(err?.message || 'Failed to register asset. Please verify input data.');
    }
  };

  const categoryOptions = categories.map((c) => ({ value: c.id, label: c.name }));

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Register New Asset"
      maxWidth="640px"
      error={submitError || error}
      footer={
        <>
          <Button variant="ghost" onClick={onClose} disabled={isLoading}>
            Cancel
          </Button>
          <Button variant="primary" onClick={handleSubmit} isLoading={isLoading}>
            Register Asset
          </Button>
        </>
      }
    >
      <form onSubmit={handleSubmit}>
        {/* Row 1: Category (1st field!) & Asset Code */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0 1rem' }}>
          <Select
            label="Category"
            iconName="category"
            required
            options={categoryOptions}
            value={formData.categoryId}
            error={formErrors.categoryId}
            onChange={(e) => handleCategoryChange(e.target.value)}
          />
          <Input
            label="Asset Code"
            iconName="qr_code"
            required
            placeholder="e.g. LAP-105"
            value={formData.assetCode}
            error={formErrors.assetCode}
            onChange={(e) => {
              setFormData({ ...formData, assetCode: e.target.value });
              if (formErrors.assetCode) {
                setFormErrors((prev) => {
                  const next = { ...prev };
                  delete next.assetCode;
                  return next;
                });
              }
              setSubmitError(null);
            }}
          />
        </div>

        {/* Row 2: Asset Name & Serial Number */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0 1rem' }}>
          <Input
            label="Asset Name"
            iconName="devices"
            required
            placeholder="e.g. MacBook Pro 16"
            value={formData.name}
            error={formErrors.name}
            onChange={(e) => {
              setFormData({ ...formData, name: e.target.value });
              if (formErrors.name) {
                setFormErrors((prev) => {
                  const next = { ...prev };
                  delete next.name;
                  return next;
                });
              }
              setSubmitError(null);
            }}
          />
          <Input
            label="Serial Number"
            iconName="fingerprint"
            required
            placeholder="e.g. C02G999MD6R"
            value={formData.serialNumber}
            error={formErrors.serialNumber}
            onChange={(e) => {
              setFormData({ ...formData, serialNumber: e.target.value });
              if (formErrors.serialNumber) {
                setFormErrors((prev) => {
                  const next = { ...prev };
                  delete next.serialNumber;
                  return next;
                });
              }
              setSubmitError(null);
            }}
          />
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0 1rem' }}>
          <Input
            label="Brand"
            iconName="branding_watermark"
            placeholder="e.g. Apple, Dell, Lenovo"
            value={formData.brand || ''}
            onChange={(e) => setFormData({ ...formData, brand: e.target.value })}
          />
          <Input
            label="Model"
            iconName="sell"
            placeholder="e.g. M3 Pro, XPS 15"
            value={formData.model || ''}
            onChange={(e) => setFormData({ ...formData, model: e.target.value })}
          />
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0 1rem' }}>
          <Select
            label="Condition"
            iconName="published_with_changes"
            options={CONDITION_OPTIONS}
            value={formData.condition}
            onChange={(e) => setFormData({ ...formData, condition: e.target.value as any })}
          />
          <Select
            label="Initial Status"
            iconName="toggle_on"
            options={STATUS_OPTIONS}
            value={formData.status}
            onChange={(e) => setFormData({ ...formData, status: e.target.value as any })}
          />
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0 1rem' }}>
          <Input
            label="Purchase Price"
            iconName="payments"
            prefix="Rs."
            type="number"
            step="1"
            min="0"
            placeholder="300000"
            value={formData.purchasePrice ?? ''}
            onKeyDown={(e) => {
              if (e.key === '-' || e.key === 'e') e.preventDefault();
            }}
            onChange={(e) =>
              setFormData({
                ...formData,
                purchasePrice: e.target.value ? parseFloat(e.target.value) : undefined,
              })
            }
          />
          <Input
            label="Purchase Date"
            iconName="calendar_today"
            type="date"
            max={
              formData.warrantyExpiryDate
                ? (formData.warrantyExpiryDate < new Date().toISOString().split('T')[0]
                    ? formData.warrantyExpiryDate
                    : new Date().toISOString().split('T')[0])
                : new Date().toISOString().split('T')[0]
            }
            value={formData.purchaseDate}
            onChange={(e) => {
              const pDate = e.target.value;
              setFormData((prev) => {
                const next = { ...prev, purchaseDate: pDate };
                if (next.warrantyExpiryDate && pDate && next.warrantyExpiryDate < pDate) {
                  next.warrantyExpiryDate = '';
                }
                return next;
              });
              if (formErrors.warrantyExpiryDate) {
                setFormErrors((prev) => {
                  const next = { ...prev };
                  delete next.warrantyExpiryDate;
                  return next;
                });
              }
            }}
          />
        </div>

        <Input
          label="Warranty Expiry Date"
          iconName="verified_user"
          type="date"
          min={formData.purchaseDate || undefined}
          value={formData.warrantyExpiryDate}
          error={formErrors.warrantyExpiryDate}
          onChange={(e) => {
            const wDate = e.target.value;
            setFormData({ ...formData, warrantyExpiryDate: wDate });
            if (formErrors.warrantyExpiryDate) {
              setFormErrors((prev) => {
                const next = { ...prev };
                delete next.warrantyExpiryDate;
                return next;
              });
            }
          }}
        />

        <div className="form-group" style={{ marginBottom: '0.75rem' }}>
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
            <span>Notes &amp; Specifications</span>
          </label>
          <textarea
            className="input-field"
            rows={3}
            placeholder="Configuration details, special instructions..."
            value={formData.notes || ''}
            style={{
              borderRadius: '12px',
              boxShadow: 'inset 0 1px 2px rgba(15, 23, 42, 0.04)',
              fontSize: '13.5px',
            }}
            onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
          />
        </div>
      </form>
    </Modal>
  );
}

export default CreateAssetForm;
