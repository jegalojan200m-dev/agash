'use client';

import React, { useState, useEffect } from 'react';
import { Modal } from '../../../components/Modal';
import { Button } from '../../../components/Button';
import { Select } from '../../../components/Select';
import { Icon } from '../../../components/Icon';
import { AssetAssignment } from '../../../types/assignment.types';
import { assetRequestsService } from '../../../services/asset-requests/asset-requests.service';
import { RequestType } from '../../../types/asset-request.types';

interface RaiseTicketModalProps {
  isOpen: boolean;
  onClose: () => void;
  activeAssignments: AssetAssignment[];
  employeeEmail?: string;
  initialAssetId?: string;
  onSuccess: () => void;
}

export function RaiseTicketModal({
  isOpen,
  onClose,
  activeAssignments,
  employeeEmail,
  initialAssetId,
  onSuccess,
}: RaiseTicketModalProps) {
  const [ticketType, setTicketType] = useState<RequestType>('DAMAGED_REPORT');
  const [selectedAssetId, setSelectedAssetId] = useState('');
  const [reason, setReason] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      if (initialAssetId) {
        setSelectedAssetId(initialAssetId);
      } else if (activeAssignments.length > 0) {
        setSelectedAssetId(activeAssignments[0].assetId);
      }
      setTicketType('DAMAGED_REPORT');
      setReason('');
      setError(null);
    }
  }, [isOpen, activeAssignments, initialAssetId]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedAssetId) {
      setError('Please select the assigned hardware device experiencing the issue');
      return;
    }
    if (!reason.trim()) {
      setError('Please describe what happened (damage details, defect behavior, or incident report)');
      return;
    }

    setLoading(true);
    setError(null);
    try {
      await assetRequestsService.createRequest({
        type: ticketType,
        assetId: selectedAssetId,
        reason: reason.trim(),
        employeeEmail,
      });
      onSuccess();
      onClose();
    } catch (err: any) {
      setError(err?.message || 'Failed to submit incident ticket');
    } finally {
      setLoading(false);
    }
  };

  const assetOptions = activeAssignments.map((asg) => ({
    value: asg.assetId,
    label: `${asg.asset?.name || 'Device'} (${asg.asset?.assetCode} • SN: ${asg.asset?.serialNumber || 'N/A'})`,
  }));

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.625rem' }}>
          <Icon name="report_problem" size={20} color="#d97706" />
          <span>Report Damaged or Lost Asset</span>
        </div>
      }
      maxWidth="560px"
      footer={
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: '0.75rem', width: '100%' }}>
          <Button variant="ghost" onClick={onClose} disabled={loading}>
            Cancel
          </Button>
          <Button variant="primary" onClick={handleSubmit} isLoading={loading}>
            Submit Ticket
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
            background: ticketType === 'LOST_REPORT' ? '#fef2f2' : '#fffbeb',
            border: `1px solid ${ticketType === 'LOST_REPORT' ? '#fecaca' : '#fde68a'}`,
            fontSize: '12.5px',
            color: ticketType === 'LOST_REPORT' ? '#991b1b' : '#92400e',
            display: 'flex',
            alignItems: 'flex-start',
            gap: '0.65rem',
          }}
        >
          <Icon name="warning" size={18} color={ticketType === 'LOST_REPORT' ? '#ef4444' : '#d97706'} />
          <span>
            {ticketType === 'LOST_REPORT'
              ? 'Raising a Lost report alerts IT Administrators and triggers security protocols. An Administrator or Asset Manager will review this ticket and provision a replacement device.'
              : 'Reporting hardware damage will notify Asset Managers to inspect the unit for maintenance, repair routing, or replacement allocation.'}
          </span>
        </div>

        {/* Incident Type Selector */}
        <div className="form-group">
          <label
            className="form-label"
            style={{
              fontSize: '12.5px',
              fontWeight: 600,
              color: 'var(--text-secondary)',
              marginBottom: '0.4rem',
              display: 'block',
            }}
          >
            Incident Classification *
          </label>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
            <button
              type="button"
              onClick={() => setTicketType('DAMAGED_REPORT')}
              style={{
                padding: '0.85rem 1rem',
                borderRadius: '10px',
                border: ticketType === 'DAMAGED_REPORT' ? '2px solid #d97706' : '1px solid var(--border-default)',
                background: ticketType === 'DAMAGED_REPORT' ? '#fffbeb' : '#ffffff',
                color: ticketType === 'DAMAGED_REPORT' ? '#b45309' : 'var(--text-primary)',
                fontWeight: ticketType === 'DAMAGED_REPORT' ? 700 : 500,
                fontSize: '13px',
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem',
                cursor: 'pointer',
                textAlign: 'left',
              }}
            >
              <Icon name="build_circle" size={18} color={ticketType === 'DAMAGED_REPORT' ? '#d97706' : 'var(--text-muted)'} />
              <span>Hardware Damaged / Defective</span>
            </button>

            <button
              type="button"
              onClick={() => setTicketType('LOST_REPORT')}
              style={{
                padding: '0.85rem 1rem',
                borderRadius: '10px',
                border: ticketType === 'LOST_REPORT' ? '2px solid #ef4444' : '1px solid var(--border-default)',
                background: ticketType === 'LOST_REPORT' ? '#fef2f2' : '#ffffff',
                color: ticketType === 'LOST_REPORT' ? '#b91c1c' : 'var(--text-primary)',
                fontWeight: ticketType === 'LOST_REPORT' ? 700 : 500,
                fontSize: '13px',
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem',
                cursor: 'pointer',
                textAlign: 'left',
              }}
            >
              <Icon name="device_unknown" size={18} color={ticketType === 'LOST_REPORT' ? '#ef4444' : 'var(--text-muted)'} />
              <span>Asset Lost / Missing</span>
            </button>
          </div>
        </div>

        {/* Device in Custody Select */}
        <div>
          <Select
            label="Hardware in Your Custody"
            options={
              assetOptions.length > 0
                ? assetOptions
                : [{ value: '', label: 'No active physical equipment checked out' }]
            }
            value={selectedAssetId}
            onChange={(e) => setSelectedAssetId(e.target.value)}
            required
            disabled={assetOptions.length === 0}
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
            <Icon name="description" size={15} color="var(--primary)" />
            <span>Incident Description &amp; Damage Details *</span>
          </label>
          <textarea
            required
            rows={3}
            placeholder={
              ticketType === 'DAMAGED_REPORT'
                ? 'Describe physical damage, cracked screen, liquid spill, or internal hardware malfunction...'
                : 'State when and where the equipment was last seen and circumstances surrounding the loss...'
            }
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

export default RaiseTicketModal;
