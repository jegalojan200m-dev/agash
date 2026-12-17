'use client';

import React, { useState, useEffect } from 'react';
import { Modal } from '../../../components/Modal';
import { Button } from '../../../components/Button';
import { Input } from '../../../components/Input';
import { Select } from '../../../components/Select';
import { Icon } from '../../../components/Icon';
import { Asset, UpdateAssetPayload } from '../../../types/asset.types';
import { AssetCategory } from '../../../types/category.types';
import { Employee } from '../../../types/employee.types';
import { employeesService } from '../../../services/employees/employees.service';
import { assignmentsService } from '../../../services/assignments/assignments.service';
import { CONDITION_OPTIONS, STATUS_OPTIONS } from '../utils/asset-filters';

export interface EditAssetFormProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (id: string, payload: UpdateAssetPayload) => Promise<boolean>;
  asset: Asset | null;
  categories: AssetCategory[];
  isLoading: boolean;
  error?: string | null;
}

export function EditAssetForm({
  isOpen,
  onClose,
  onSubmit,
  asset,
  categories,
  isLoading,
  error,
}: EditAssetFormProps) {
  const [formData, setFormData] = useState<UpdateAssetPayload>({});
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Employee Assignment State & Popup
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [isAssignPopupOpen, setIsAssignPopupOpen] = useState(false);
  const [selectedEmployeeId, setSelectedEmployeeId] = useState('');
  const [assignNotes, setAssignNotes] = useState('');
  const [assignedEmployee, setAssignedEmployee] = useState<Employee | null>(null);
  const [assignError, setAssignError] = useState<string | null>(null);

  // Load Active Employees
  useEffect(() => {
    if (isOpen) {
      employeesService
        .getEmployees({ limit: 100, status: 'ACTIVE' })
        .then((res) => {
          setEmployees(res.items || []);
        })
        .catch((err) => {
          console.error('Failed to load active employees for assignment', err);
        });
    }
  }, [isOpen]);

  useEffect(() => {
    if (asset) {
      setFormData({
        name: asset.name,
        brand: asset.brand || '',
        model: asset.model || '',
        categoryId: asset.categoryId,
        status: asset.status,
        condition: asset.condition,
        purchasePrice: asset.purchasePrice ?? undefined,
        purchaseDate: asset.purchaseDate ? asset.purchaseDate.substring(0, 10) : '',
        warrantyExpiryDate: asset.warrantyExpiryDate ? asset.warrantyExpiryDate.substring(0, 10) : '',
        notes: asset.notes || '',
      });
      setErrors({});
      setSelectedEmployeeId('');
      setAssignNotes('');
      setAssignError(null);
      setIsAssignPopupOpen(false);

      const activeAsg =
        asset.assignments?.find((a) => a.status === 'ACTIVE') || asset.currentAssignment;
      if (activeAsg?.employee) {
        setAssignedEmployee(activeAsg.employee as any);
      } else {
        setAssignedEmployee(null);
      }
    }
  }, [asset]);

  if (!asset) return null;

  const validate = (): boolean => {
    const errs: Record<string, string> = {};
    if (!formData.name?.trim()) errs.name = 'Asset name is required';
    if (!formData.categoryId) errs.categoryId = 'Category is required';
    if (formData.purchaseDate && formData.warrantyExpiryDate) {
      if (formData.warrantyExpiryDate < formData.purchaseDate) {
        errs.warrantyExpiryDate = 'Warranty expiry date cannot be earlier than purchase date';
      }
    }
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleStatusChange = (newStatus: string) => {
    setFormData({ ...formData, status: newStatus as any });

    if (newStatus === 'ASSIGNED') {
      // If the asset does not have a confirmed assigned employee, open the selection popup
      if (!assignedEmployee) {
        setIsAssignPopupOpen(true);
      }
    }
  };

  const handleConfirmAssignmentPopup = () => {
    if (!selectedEmployeeId) {
      setAssignError('Please select an active employee from the list');
      return;
    }
    const emp = employees.find((e) => e.id === selectedEmployeeId) || null;
    setAssignedEmployee(emp);
    setFormData((prev) => ({ ...prev, status: 'ASSIGNED' }));
    setIsAssignPopupOpen(false);
    setAssignError(null);
  };

  const handleCancelAssignmentPopup = () => {
    setIsAssignPopupOpen(false);
    setAssignError(null);
    // If no employee was assigned yet, revert status back to previous non-assigned status
    if (!assignedEmployee) {
      const fallbackStatus = asset.status === 'ASSIGNED' ? 'AVAILABLE' : asset.status;
      setFormData((prev) => ({ ...prev, status: fallbackStatus }));
      setSelectedEmployeeId('');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    // Safety guard: If status is ASSIGNED but no employee is selected, force popup
    if (formData.status === 'ASSIGNED' && !assignedEmployee && !selectedEmployeeId) {
      setIsAssignPopupOpen(true);
      return;
    }

    const payload: UpdateAssetPayload = {
      name: formData.name?.trim(),
      brand: formData.brand?.trim() || undefined,
      model: formData.model?.trim() || undefined,
      categoryId: formData.categoryId,
      status: formData.status,
      condition: formData.condition,
      purchasePrice: formData.purchasePrice !== undefined ? Number(formData.purchasePrice) : undefined,
      purchaseDate: formData.purchaseDate ? new Date(formData.purchaseDate).toISOString() : undefined,
      warrantyExpiryDate: formData.warrantyExpiryDate
        ? new Date(formData.warrantyExpiryDate).toISOString()
        : undefined,
      notes: formData.notes?.trim() || undefined,
    };

    // If an employee was newly selected to be assigned:
    if (formData.status === 'ASSIGNED' && selectedEmployeeId) {
      try {
        await assignmentsService.createAssignment({
          assetId: asset.id,
          employeeId: selectedEmployeeId,
          notes: assignNotes.trim() || undefined,
        });
      } catch (err: any) {
        setErrors({
          status: err?.message || 'Failed to create active assignment for selected employee',
        });
        return;
      }
    }

    await onSubmit(asset.id, payload);
  };

  const categoryOptions = categories.map((c) => ({ value: c.id, label: c.name }));
  const selectedEmpDetail =
    employees.find((e) => e.id === selectedEmployeeId) || assignedEmployee;

  return (
    <>
      <Modal
        isOpen={isOpen}
        onClose={onClose}
        title={`Edit Asset: ${asset.assetCode}`}
        maxWidth="640px"
        error={error || Object.values(errors)[0]}
        footer={
          <>
            <Button variant="ghost" onClick={onClose} disabled={isLoading}>
              Cancel
            </Button>
            <Button variant="primary" onClick={handleSubmit} isLoading={isLoading}>
              Save Changes
            </Button>
          </>
        }
      >
        <form onSubmit={handleSubmit}>
          <div
            style={{
              marginBottom: '1rem',
              padding: '0.75rem 1rem',
              background: 'var(--bg-surface-elevated)',
              borderRadius: 'var(--radius-md)',
            }}
          >
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Identifier / Serial</div>
            <div style={{ fontFamily: 'var(--font-mono)', fontWeight: 600, color: 'var(--primary)' }}>
              {asset.assetCode} • SN: {asset.serialNumber || 'Unspecified'}
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0 1rem' }}>
            <Input
              label="Asset Name"
              iconName="devices"
              required
              value={formData.name || ''}
              error={errors.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            />
            <Select
              label="Category"
              iconName="category"
              required
              options={categoryOptions}
              value={formData.categoryId || ''}
              error={errors.categoryId}
              onChange={(e) => setFormData({ ...formData, categoryId: e.target.value })}
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0 1rem' }}>
            <Input
              label="Brand"
              iconName="branding_watermark"
              value={formData.brand || ''}
              onChange={(e) => setFormData({ ...formData, brand: e.target.value })}
            />
            <Input
              label="Model"
              iconName="sell"
              value={formData.model || ''}
              onChange={(e) => setFormData({ ...formData, model: e.target.value })}
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0 1rem' }}>
            <Select
              label="Status"
              iconName="toggle_on"
              options={STATUS_OPTIONS}
              value={formData.status}
              error={errors.status}
              onChange={(e) => handleStatusChange(e.target.value)}
            />
            <Select
              label="Condition"
              iconName="published_with_changes"
              options={CONDITION_OPTIONS}
              value={formData.condition}
              onChange={(e) => setFormData({ ...formData, condition: e.target.value as any })}
            />
          </div>

          {/* Active Custodian Banner if status is ASSIGNED */}
          {formData.status === 'ASSIGNED' && (
            <div
              style={{
                marginTop: '0.25rem',
                marginBottom: '1rem',
                padding: '0.75rem 1rem',
                borderRadius: '10px',
                background: assignedEmployee ? '#ecfdf5' : '#fffbeb',
                border: `1px solid ${assignedEmployee ? '#a7f3d0' : '#fde68a'}`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '0.75rem',
              }}
            >
              {assignedEmployee ? (
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                  <div
                    className="avatar-circle"
                    style={{ width: '34px', height: '34px', fontSize: '13px' }}
                  >
                    {assignedEmployee.firstName ? assignedEmployee.firstName.charAt(0) : 'E'}
                  </div>
                  <div>
                    <div
                      style={{
                        fontSize: '11px',
                        fontWeight: 700,
                        color: '#059669',
                        textTransform: 'uppercase',
                        letterSpacing: '0.04em',
                      }}
                    >
                      Assigned Custodian
                    </div>
                    <div style={{ fontSize: '13px', fontWeight: 700, color: '#0f172a' }}>
                      {assignedEmployee.firstName} {assignedEmployee.lastName}
                      <span
                        style={{
                          fontSize: '11.5px',
                          fontWeight: 500,
                          color: '#64748b',
                          marginLeft: '6px',
                        }}
                      >
                        ({assignedEmployee.employeeCode} • {assignedEmployee.department})
                      </span>
                    </div>
                  </div>
                </div>
              ) : (
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#b45309' }}>
                  <Icon name="warning" size={18} color="#d97706" />
                  <span style={{ fontSize: '12.5px', fontWeight: 600 }}>
                    No employee linked yet. Click to select an employee.
                  </span>
                </div>
              )}
              <button
                type="button"
                onClick={() => setIsAssignPopupOpen(true)}
                style={{
                  background: '#ffffff',
                  border: `1px solid ${assignedEmployee ? '#a7f3d0' : '#fde68a'}`,
                  borderRadius: '6px',
                  padding: '4px 10px',
                  fontSize: '11.5px',
                  fontWeight: 600,
                  color: assignedEmployee ? '#059669' : '#b45309',
                  cursor: 'pointer',
                  whiteSpace: 'nowrap',
                }}
              >
                {assignedEmployee ? 'Change Employee' : 'Select Employee'}
              </button>
            </div>
          )}

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0 1rem' }}>
            <Input
              label="Purchase Price"
              iconName="payments"
              prefix="Rs."
              type="number"
              step="1"
              min="0"
              placeholder="300000"
              onKeyDown={(e) => {
                if (e.key === '-' || e.key === 'e') e.preventDefault();
              }}
              value={formData.purchasePrice ?? ''}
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
              value={formData.purchaseDate || ''}
              onChange={(e) => {
                const newPurchDate = e.target.value;
                setFormData((prev) => {
                  const updated = { ...prev, purchaseDate: newPurchDate };
                  if (prev.warrantyExpiryDate && newPurchDate && prev.warrantyExpiryDate < newPurchDate) {
                    updated.warrantyExpiryDate = '';
                  }
                  return updated;
                });
                if (errors.warrantyExpiryDate) {
                  setErrors((prev) => {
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
            value={formData.warrantyExpiryDate || ''}
            error={errors.warrantyExpiryDate}
            onChange={(e) => {
              const newExpiry = e.target.value;
              setFormData({ ...formData, warrantyExpiryDate: newExpiry });
              if (errors.warrantyExpiryDate) {
                setErrors((prev) => {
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
              <span>Notes</span>
            </label>
            <textarea
              className="input-field"
              rows={3}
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

      {/* Assign to Employee Popup Modal */}
      <Modal
        isOpen={isAssignPopupOpen}
        onClose={handleCancelAssignmentPopup}
        title="Assign Asset to Employee"
        maxWidth="540px"
        zIndex={1050}
        footer={
          <>
            <Button variant="ghost" onClick={handleCancelAssignmentPopup}>
              Cancel
            </Button>
            <Button
              variant="primary"
              disabled={!selectedEmployeeId}
              onClick={handleConfirmAssignmentPopup}
            >
              Confirm Employee
            </Button>
          </>
        }
      >
        <div
          style={{
            marginBottom: '1.25rem',
            padding: '0.85rem 1rem',
            background: 'var(--bg-surface-elevated)',
            borderRadius: '10px',
            border: '1px solid var(--border-subtle)',
          }}
        >
          <div
            style={{
              fontSize: '11px',
              fontWeight: 700,
              color: 'var(--primary)',
              textTransform: 'uppercase',
              letterSpacing: '0.04em',
            }}
          >
            Equipment to Deploy
          </div>
          <div style={{ fontSize: '14px', fontWeight: 700, color: 'var(--text-primary)', marginTop: '2px' }}>
            {asset.name}
            <span
              style={{
                fontFamily: 'var(--font-mono)',
                fontSize: '12px',
                fontWeight: 600,
                color: 'var(--text-muted)',
                marginLeft: '8px',
              }}
            >
              ({asset.assetCode})
            </span>
          </div>
        </div>

        {assignError && (
          <div
            style={{
              padding: '0.75rem 1rem',
              borderRadius: '8px',
              background: 'var(--error-bg)',
              border: '1px solid var(--error-border)',
              color: 'var(--error)',
              marginBottom: '1rem',
              fontSize: '12.5px',
            }}
          >
            {assignError}
          </div>
        )}

        <Select
          label="Select Employee Custodian *"
          iconName="person"
          options={[
            { value: '', label: '-- Choose an Active Employee --' },
            ...employees.map((e) => ({
              value: e.id,
              label: `${e.employeeCode} - ${e.firstName} ${e.lastName} (${e.department})`,
            })),
          ]}
          value={selectedEmployeeId || assignedEmployee?.id || ''}
          onChange={(e) => {
            setSelectedEmployeeId(e.target.value);
            setAssignError(null);
          }}
        />

        {/* Selected Employee Details Preview Card */}
        {selectedEmpDetail && (
          <div
            style={{
              marginTop: '1rem',
              padding: '1rem',
              borderRadius: '12px',
              background: '#f8fafc',
              border: '1px solid #e2e8f0',
              display: 'flex',
              alignItems: 'center',
              gap: '1rem',
            }}
          >
            <div
              className="avatar-circle"
              style={{ width: '42px', height: '42px', fontSize: '16px', flexShrink: 0 }}
            >
              {selectedEmpDetail.firstName ? selectedEmpDetail.firstName.charAt(0) : 'E'}
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontSize: '14px', fontWeight: 700, color: '#0f172a' }}>
                {selectedEmpDetail.firstName} {selectedEmpDetail.lastName}
              </div>
              <div style={{ fontSize: '12px', color: '#475569', marginTop: '2px' }}>
                <span style={{ fontWeight: 700, color: 'var(--primary)' }}>
                  {selectedEmpDetail.employeeCode}
                </span>{' '}
                • {selectedEmpDetail.designation}
              </div>
              <div style={{ fontSize: '11.5px', color: '#64748b', marginTop: '2px' }}>
                {selectedEmpDetail.department} • {selectedEmpDetail.email}
              </div>
            </div>
          </div>
        )}

        <div className="form-group" style={{ marginTop: '1rem', marginBottom: 0 }}>
          <label className="form-label">Deployment / Handover Notes (Optional)</label>
          <textarea
            className="input-field"
            rows={2}
            placeholder="e.g. Workstation deployment, accessories handed over..."
            value={assignNotes}
            onChange={(e) => setAssignNotes(e.target.value)}
          />
        </div>
      </Modal>
    </>
  );
}

export default EditAssetForm;
