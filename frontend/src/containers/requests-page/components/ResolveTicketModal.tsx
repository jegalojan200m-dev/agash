'use client';

import React, { useState, useEffect } from 'react';
import { Modal } from '../../../components/Modal';
import { Button } from '../../../components/Button';
import { Select } from '../../../components/Select';
import { AssetRequest, ResolveRequestPayload } from '../../../types/asset-request.types';
import { Asset } from '../../../types/asset.types';
import { assetsService } from '../../../services/assets/assets.service';
import { assetRequestsService } from '../../../services/asset-requests/asset-requests.service';
import { Icon } from '../../../components/Icon';

interface ResolveTicketModalProps {
  isOpen: boolean;
  onClose: () => void;
  request: AssetRequest | null;
  onSuccess: () => void;
}

export function ResolveTicketModal({
  isOpen,
  onClose,
  request,
  onSuccess,
}: ResolveTicketModalProps) {
  const [availableAssets, setAvailableAssets] = useState<Asset[]>([]);
  const [loadingAssets, setLoadingAssets] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Form state
  const [action, setAction] = useState<string>('APPROVE');
  const [giveReplacement, setGiveReplacement] = useState(false);
  const [selectedAssetId, setSelectedAssetId] = useState<string>('');
  const [adminNotes, setAdminNotes] = useState<string>('');

  // Target Category for filtering:
  // For NEW_ASSET: request.categoryId
  // For DAMAGED_REPORT / LOST_REPORT: request.asset?.categoryId or request.categoryId
  const targetCategoryId =
    request?.type === 'NEW_ASSET'
      ? request?.categoryId
      : request?.asset?.categoryId || request?.categoryId;

  const targetCategoryName =
    request?.type === 'NEW_ASSET'
      ? request?.category?.name
      : request?.asset?.category?.name || request?.category?.name;

  useEffect(() => {
    if (!isOpen || !request) return;

    setError(null);
    setAdminNotes('');
    setGiveReplacement(false);
    setSelectedAssetId('');

    if (request.type === 'NEW_ASSET') {
      setAction('APPROVE');
    } else if (request.type === 'DAMAGED_REPORT') {
      setAction('SEND_REPAIR');
    } else if (request.type === 'LOST_REPORT') {
      setAction('MARK_LOST');
    }

    // Fetch available depot assets
    setLoadingAssets(true);
    assetsService
      .getAssets({ status: 'AVAILABLE', limit: 200 })
      .then((res) => {
        const items = res.items || [];
        setAvailableAssets(items);

        // Pre-select first matching asset in the requested category
        const catId =
          request.type === 'NEW_ASSET'
            ? request.categoryId
            : request.asset?.categoryId || request.categoryId;

        if (catId) {
          const match = items.find((a: Asset) => a.categoryId === catId);
          if (match) setSelectedAssetId(match.id);
        } else if (items.length > 0) {
          setSelectedAssetId(items[0].id);
        }
      })
      .catch((err) => {
        console.error('Failed to fetch available assets', err);
      })
      .finally(() => {
        setLoadingAssets(false);
      });
  }, [isOpen, request]);

  if (!request) return null;

  // STRICT CATEGORY FILTERING:
  // Only show available assets matching the requested category!
  const filteredAssets = targetCategoryId
    ? availableAssets.filter((a) => a.categoryId === targetCategoryId)
    : availableAssets;

  const assetOptions = [
    {
      value: '',
      label:
        filteredAssets.length > 0
          ? `Select available ${targetCategoryName || 'hardware'} (${filteredAssets.length} in stock)...`
          : `No available ${targetCategoryName || 'hardware'} units in stock`,
    },
    ...filteredAssets.map((a) => ({
      value: a.id,
      label: `${a.assetCode} - ${a.name} (${a.brand || 'Hardware'}${a.serialNumber ? ` • SN: ${a.serialNumber}` : ''})`,
    })),
  ];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    // Validation
    if (request.type === 'NEW_ASSET' && action === 'APPROVE') {
      if (!selectedAssetId) {
        setError(`Please select an available ${targetCategoryName || 'asset'} to allocate to the employee.`);
        return;
      }
    }

    if (giveReplacement && !selectedAssetId) {
      setError(`Please select an available replacement ${targetCategoryName || 'asset'} to issue from the depot.`);
      return;
    }

    setSubmitting(true);
    try {
      const payload: ResolveRequestPayload = {
        action: action as any,
        adminNotes: adminNotes.trim() || undefined,
        replacementAssetId:
          (request.type === 'NEW_ASSET' && action === 'APPROVE') || giveReplacement
            ? selectedAssetId
            : undefined,
      };

      await assetRequestsService.resolveRequest(request.id, payload);
      onSuccess();
      onClose();
    } catch (err: any) {
      console.error('Failed to resolve request', err);
      setError(err?.response?.data?.message || err?.message || 'Failed to take action on ticket');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={
        request.type === 'NEW_ASSET'
          ? `Process Equipment Request: ${targetCategoryName || 'Hardware'}`
          : `Resolve Incident Ticket: ${request.type === 'DAMAGED_REPORT' ? 'Damaged Hardware' : 'Lost Device'}`
      }
      maxWidth="640px"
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
              fontSize: '13px',
              fontWeight: 500,
            }}
          >
            {error}
          </div>
        )}

        {/* Ticket Summary Card */}
        <div
          style={{
            padding: '1rem',
            borderRadius: '10px',
            background: 'var(--bg-surface-low)',
            border: '1px solid var(--border-subtle)',
            display: 'flex',
            flexDirection: 'column',
            gap: '0.65rem',
            fontSize: '13px',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontWeight: 700, color: 'var(--text-primary)', fontSize: '14px' }}>
              {request.employee?.firstName} {request.employee?.lastName}
            </span>
            <span
              style={{
                fontFamily: 'var(--font-mono)',
                fontSize: '11px',
                padding: '2px 8px',
                borderRadius: '6px',
                background: 'rgba(0,0,0,0.06)',
                color: 'var(--text-muted)',
              }}
            >
              {request.employee?.employeeCode} • {request.employee?.department || 'Staff'}
            </span>
          </div>

          {request.type === 'NEW_ASSET' ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span style={{ color: 'var(--text-muted)' }}>Requested Category:</span>
              <span
                style={{
                  color: 'var(--primary)',
                  fontWeight: 700,
                  fontSize: '13.5px',
                  background: 'rgba(16, 185, 129, 0.1)',
                  padding: '2px 8px',
                  borderRadius: '4px',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '4px',
                }}
              >
                <Icon name="category" size={14} color="var(--primary)" />
                {targetCategoryName || 'Unspecified Hardware'}
              </span>
            </div>
          ) : (
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span style={{ color: 'var(--text-muted)' }}>Reported Equipment:</span>
                <strong style={{ color: 'var(--text-primary)' }}>
                  {request.asset?.name} ({request.asset?.assetCode})
                </strong>
                {targetCategoryName && (
                  <span
                    style={{
                      color: 'var(--primary)',
                      fontSize: '11px',
                      fontWeight: 600,
                      background: 'rgba(16, 185, 129, 0.1)',
                      padding: '2px 6px',
                      borderRadius: '4px',
                    }}
                  >
                    {targetCategoryName}
                  </span>
                )}
              </div>
              {request.asset?.serialNumber && (
                <div style={{ color: 'var(--text-muted)', fontSize: '11.5px', marginTop: '2px' }}>
                  Serial Number: {request.asset.serialNumber}
                </div>
              )}
            </div>
          )}

          <div style={{ borderTop: '1px solid var(--border-subtle)', paddingTop: '0.5rem', marginTop: '0.2rem' }}>
            <span style={{ color: 'var(--text-muted)', display: 'block', marginBottom: '2px', fontSize: '11.5px', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
              Employee Statement / Justification:
            </span>
            <p style={{ margin: 0, color: 'var(--text-primary)', fontStyle: 'italic', background: 'rgba(255,255,255,0.6)', padding: '6px 10px', borderRadius: '6px' }}>
              "{request.reason}"
            </p>
          </div>
        </div>

        {/* Action Selection for NEW_ASSET */}
        {request.type === 'NEW_ASSET' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
            <div className="form-group">
              <label className="form-label" style={{ fontWeight: 600 }}>Decision Protocol</label>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                <button
                  type="button"
                  onClick={() => setAction('APPROVE')}
                  style={{
                    padding: '0.75rem',
                    borderRadius: '8px',
                    border: `2px solid ${action === 'APPROVE' ? 'var(--primary)' : 'var(--border-subtle)'}`,
                    background: action === 'APPROVE' ? 'rgba(16, 185, 129, 0.08)' : 'transparent',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.5rem',
                    cursor: 'pointer',
                    fontWeight: 600,
                    color: action === 'APPROVE' ? 'var(--primary)' : 'var(--text-secondary)',
                    transition: 'all 0.2s ease',
                  }}
                >
                  <Icon name="check_circle" size={18} color={action === 'APPROVE' ? 'var(--primary)' : 'var(--text-muted)'} />
                  <span>Approve &amp; Deploy</span>
                </button>

                <button
                  type="button"
                  onClick={() => setAction('REJECT')}
                  style={{
                    padding: '0.75rem',
                    borderRadius: '8px',
                    border: `2px solid ${action === 'REJECT' ? 'var(--error)' : 'var(--border-subtle)'}`,
                    background: action === 'REJECT' ? 'rgba(239, 68, 68, 0.08)' : 'transparent',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.5rem',
                    cursor: 'pointer',
                    fontWeight: 600,
                    color: action === 'REJECT' ? 'var(--error)' : 'var(--text-secondary)',
                    transition: 'all 0.2s ease',
                  }}
                >
                  <Icon name="cancel" size={18} color={action === 'REJECT' ? 'var(--error)' : 'var(--text-muted)'} />
                  <span>Reject Request</span>
                </button>
              </div>
            </div>

            {action === 'APPROVE' && (
              <div>
                <div style={{ marginBottom: '6px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <label className="form-label" style={{ margin: 0, fontWeight: 600 }}>
                    Select Available {targetCategoryName || 'Hardware'} to Assign
                  </label>
                  <span
                    style={{
                      fontSize: '11px',
                      fontWeight: 600,
                      color: filteredAssets.length > 0 ? 'var(--primary)' : 'var(--error)',
                      background: filteredAssets.length > 0 ? 'rgba(16, 185, 129, 0.1)' : 'rgba(239, 68, 68, 0.1)',
                      padding: '2px 8px',
                      borderRadius: '4px',
                    }}
                  >
                    Showing {targetCategoryName}s only ({filteredAssets.length} available)
                  </span>
                </div>

                {filteredAssets.length === 0 ? (
                  <div
                    style={{
                      padding: '0.85rem 1rem',
                      borderRadius: '8px',
                      background: 'rgba(239, 68, 68, 0.08)',
                      border: '1px solid rgba(239, 68, 68, 0.25)',
                      color: 'var(--error)',
                      fontSize: '13px',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.65rem',
                    }}
                  >
                    <Icon name="warning" size={18} color="var(--error)" />
                    <div>
                      <strong>No available {targetCategoryName} units in stock.</strong>
                      <div style={{ fontSize: '11.5px', marginTop: '2px', opacity: 0.9 }}>
                        All {targetCategoryName} assets are currently deployed. Register new assets or intake returns before approving.
                      </div>
                    </div>
                  </div>
                ) : (
                  <Select
                    label=""
                    required
                    options={assetOptions}
                    value={selectedAssetId}
                    onChange={(e) => setSelectedAssetId(e.target.value)}
                    disabled={loadingAssets}
                  />
                )}
              </div>
            )}
          </div>
        )}

        {/* Action Selection for DAMAGED_REPORT */}
        {request.type === 'DAMAGED_REPORT' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
            <div className="form-group">
              <label className="form-label" style={{ fontWeight: 600 }}>Asset Custody &amp; Status Action</label>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                <button
                  type="button"
                  onClick={() => setAction('SEND_REPAIR')}
                  style={{
                    padding: '0.75rem',
                    borderRadius: '8px',
                    border: `2px solid ${action === 'SEND_REPAIR' ? 'var(--primary)' : 'var(--border-subtle)'}`,
                    background: action === 'SEND_REPAIR' ? 'rgba(16, 185, 129, 0.08)' : 'transparent',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.5rem',
                    cursor: 'pointer',
                    fontWeight: 600,
                    color: action === 'SEND_REPAIR' ? 'var(--primary)' : 'var(--text-secondary)',
                    fontSize: '12.5px',
                  }}
                >
                  <Icon name="build" size={18} color={action === 'SEND_REPAIR' ? 'var(--primary)' : 'var(--text-muted)'} />
                  <span>Send to Repair Depot</span>
                </button>

                <button
                  type="button"
                  onClick={() => setAction('MARK_DAMAGED')}
                  style={{
                    padding: '0.75rem',
                    borderRadius: '8px',
                    border: `2px solid ${action === 'MARK_DAMAGED' ? '#f59e0b' : 'var(--border-subtle)'}`,
                    background: action === 'MARK_DAMAGED' ? 'rgba(245, 158, 11, 0.08)' : 'transparent',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.5rem',
                    cursor: 'pointer',
                    fontWeight: 600,
                    color: action === 'MARK_DAMAGED' ? '#d97706' : 'var(--text-secondary)',
                    fontSize: '12.5px',
                  }}
                >
                  <Icon name="warning" size={18} color={action === 'MARK_DAMAGED' ? '#d97706' : 'var(--text-muted)'} />
                  <span>Mark as Damaged</span>
                </button>
              </div>
            </div>

            {/* Give Replacement Asset Toggle */}
            <div
              style={{
                padding: '0.85rem 1rem',
                borderRadius: '8px',
                background: 'var(--bg-surface-lowest)',
                border: '1px solid var(--border-subtle)',
                display: 'flex',
                flexDirection: 'column',
                gap: '0.75rem',
              }}
            >
              <label style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', cursor: 'pointer', margin: 0 }}>
                <input
                  type="checkbox"
                  checked={giveReplacement}
                  onChange={(e) => setGiveReplacement(e.target.checked)}
                  style={{ width: '17px', height: '17px', accentColor: 'var(--primary)' }}
                />
                <span style={{ fontWeight: 600, fontSize: '13.5px', color: 'var(--text-primary)' }}>
                  Give Another Asset (Issue Immediate Replacement to Employee)
                </span>
              </label>

              {giveReplacement && (
                <div style={{ marginTop: '0.25rem' }}>
                  <div style={{ marginBottom: '6px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <label className="form-label" style={{ margin: 0, fontWeight: 600 }}>
                      Select Replacement {targetCategoryName || 'Hardware'}
                    </label>
                    <span
                      style={{
                        fontSize: '11px',
                        fontWeight: 600,
                        color: filteredAssets.length > 0 ? 'var(--primary)' : 'var(--error)',
                        background: filteredAssets.length > 0 ? 'rgba(16, 185, 129, 0.1)' : 'rgba(239, 68, 68, 0.1)',
                        padding: '2px 8px',
                        borderRadius: '4px',
                      }}
                    >
                      Showing {targetCategoryName}s only ({filteredAssets.length} in stock)
                    </span>
                  </div>

                  {filteredAssets.length === 0 ? (
                    <div
                      style={{
                        padding: '0.75rem 1rem',
                        borderRadius: '8px',
                        background: 'rgba(239, 68, 68, 0.08)',
                        border: '1px solid rgba(239, 68, 68, 0.25)',
                        color: 'var(--error)',
                        fontSize: '12.5px',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.5rem',
                      }}
                    >
                      <Icon name="warning" size={16} color="var(--error)" />
                      <span>No available {targetCategoryName} units in stock for replacement.</span>
                    </div>
                  ) : (
                    <Select
                      label=""
                      required
                      options={assetOptions}
                      value={selectedAssetId}
                      onChange={(e) => setSelectedAssetId(e.target.value)}
                      disabled={loadingAssets}
                    />
                  )}

                  <span style={{ fontSize: '11.5px', color: 'var(--primary)', marginTop: '4px', display: 'block' }}>
                    This will automatically create a new active custody assignment for {request.employee?.firstName}.
                  </span>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Action Selection for LOST_REPORT */}
        {request.type === 'LOST_REPORT' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
            <div className="form-group">
              <label className="form-label" style={{ fontWeight: 600 }}>Incident Action</label>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                <button
                  type="button"
                  onClick={() => setAction('MARK_LOST')}
                  style={{
                    padding: '0.75rem',
                    borderRadius: '8px',
                    border: `2px solid ${action === 'MARK_LOST' ? 'var(--error)' : 'var(--border-subtle)'}`,
                    background: action === 'MARK_LOST' ? 'rgba(239, 68, 68, 0.08)' : 'transparent',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.5rem',
                    cursor: 'pointer',
                    fontWeight: 600,
                    color: action === 'MARK_LOST' ? 'var(--error)' : 'var(--text-secondary)',
                    fontSize: '12.5px',
                  }}
                >
                  <Icon name="search_off" size={18} color={action === 'MARK_LOST' ? 'var(--error)' : 'var(--text-muted)'} />
                  <span>Mark Asset as Lost</span>
                </button>

                <button
                  type="button"
                  onClick={() => setAction('CLOSE')}
                  style={{
                    padding: '0.75rem',
                    borderRadius: '8px',
                    border: `2px solid ${action === 'CLOSE' ? 'var(--text-outline)' : 'var(--border-subtle)'}`,
                    background: action === 'CLOSE' ? 'rgba(0,0,0,0.05)' : 'transparent',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.5rem',
                    cursor: 'pointer',
                    fontWeight: 600,
                    color: 'var(--text-primary)',
                    fontSize: '12.5px',
                  }}
                >
                  <Icon name="check" size={18} color="var(--text-muted)" />
                  <span>Dismiss / Close Report</span>
                </button>
              </div>
            </div>

            {/* Give Replacement Asset Toggle */}
            <div
              style={{
                padding: '0.85rem 1rem',
                borderRadius: '8px',
                background: 'var(--bg-surface-lowest)',
                border: '1px solid var(--border-subtle)',
                display: 'flex',
                flexDirection: 'column',
                gap: '0.75rem',
              }}
            >
              <label style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', cursor: 'pointer', margin: 0 }}>
                <input
                  type="checkbox"
                  checked={giveReplacement}
                  onChange={(e) => setGiveReplacement(e.target.checked)}
                  style={{ width: '17px', height: '17px', accentColor: 'var(--primary)' }}
                />
                <span style={{ fontWeight: 600, fontSize: '13.5px', color: 'var(--text-primary)' }}>
                  Give Another Asset (Issue Immediate Replacement to Employee)
                </span>
              </label>

              {giveReplacement && (
                <div style={{ marginTop: '0.25rem' }}>
                  <div style={{ marginBottom: '6px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <label className="form-label" style={{ margin: 0, fontWeight: 600 }}>
                      Select Replacement {targetCategoryName || 'Hardware'}
                    </label>
                    <span
                      style={{
                        fontSize: '11px',
                        fontWeight: 600,
                        color: filteredAssets.length > 0 ? 'var(--primary)' : 'var(--error)',
                        background: filteredAssets.length > 0 ? 'rgba(16, 185, 129, 0.1)' : 'rgba(239, 68, 68, 0.1)',
                        padding: '2px 8px',
                        borderRadius: '4px',
                      }}
                    >
                      Showing {targetCategoryName}s only ({filteredAssets.length} in stock)
                    </span>
                  </div>

                  {filteredAssets.length === 0 ? (
                    <div
                      style={{
                        padding: '0.75rem 1rem',
                        borderRadius: '8px',
                        background: 'rgba(239, 68, 68, 0.08)',
                        border: '1px solid rgba(239, 68, 68, 0.25)',
                        color: 'var(--error)',
                        fontSize: '12.5px',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.5rem',
                      }}
                    >
                      <Icon name="warning" size={16} color="var(--error)" />
                      <span>No available {targetCategoryName} units in stock for replacement.</span>
                    </div>
                  ) : (
                    <Select
                      label=""
                      required
                      options={assetOptions}
                      value={selectedAssetId}
                      onChange={(e) => setSelectedAssetId(e.target.value)}
                      disabled={loadingAssets}
                    />
                  )}

                  <span style={{ fontSize: '11.5px', color: 'var(--primary)', marginTop: '4px', display: 'block' }}>
                    This will automatically create a new active custody assignment for {request.employee?.firstName}.
                  </span>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Resolution Notes */}
        <div className="form-group">
          <label className="form-label">Administrative Resolution Notes &amp; Audit Trail</label>
          <textarea
            className="input-field"
            rows={2}
            placeholder="Action details, RMA repair number, delivery instructions..."
            value={adminNotes}
            onChange={(e) => setAdminNotes(e.target.value)}
          />
        </div>

        {/* Footer Buttons */}
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '0.5rem' }}>
          <Button variant="ghost" type="button" onClick={onClose} disabled={submitting}>
            Cancel
          </Button>
          <Button
            variant="primary"
            type="submit"
            isLoading={submitting}
            disabled={action === 'APPROVE' && filteredAssets.length === 0}
          >
            Confirm Action &amp; Resolve
          </Button>
        </div>
      </form>
    </Modal>
  );
}
