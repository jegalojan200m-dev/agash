'use client';

import React, { useState, useEffect } from 'react';
import { Modal } from '../../../components/Modal';
import { Button } from '../../../components/Button';
import { Badge } from '../../../components/Badge';
import { Icon } from '../../../components/Icon';
import { Asset, AssetHistoryItem } from '../../../types/asset.types';
import { assetsService } from '../../../services/assets/assets.service';
import { formatDate } from '../../assets-page/utils/asset-filters';

interface AssetLifecycleModalProps {
  isOpen: boolean;
  onClose: () => void;
  asset: Asset | null;
}

export function AssetLifecycleModal({ isOpen, onClose, asset }: AssetLifecycleModalProps) {
  const [historyItems, setHistoryItems] = useState<AssetHistoryItem[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    async function loadHistory() {
      if (!asset) return;
      setLoading(true);
      try {
        const items = await assetsService.getAssetHistory(asset.id);
        setHistoryItems(items);
      } catch (err) {
        console.error('Failed to load asset lifecycle history', err);
      } finally {
        setLoading(false);
      }
    }
    if (isOpen && asset) {
      loadHistory();
    }
  }, [isOpen, asset]);

  if (!asset) return null;

  const getActionIcon = (action: string) => {
    const act = action.toUpperCase();
    if (act.includes('ASSIGN')) return 'person_add';
    if (act.includes('RETURN')) return 'assignment_return';
    if (act.includes('REPAIR') || act.includes('MAINT')) return 'build';
    if (act.includes('CREATE')) return 'add_circle';
    if (act.includes('DAMAGE') || act.includes('LOST')) return 'warning';
    return 'history';
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.625rem' }}>
          <div
            style={{
              width: '32px',
              height: '32px',
              borderRadius: '8px',
              background: '#ecfdf5',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Icon name="history" size={20} color="var(--primary)" />
          </div>
          <span style={{ fontWeight: 800 }}>Hardware Lifecycle Audit Trail</span>
        </div>
      }
      maxWidth="700px"
      footer={
        <Button variant="secondary" onClick={onClose}>
          Close
        </Button>
      }
    >
      <div
        style={{
          marginBottom: '1.5rem',
          padding: '1rem 1.15rem',
          background: 'linear-gradient(135deg, rgba(248, 250, 252, 0.95) 0%, rgba(236, 253, 245, 0.45) 100%)',
          borderRadius: '12px',
          border: '1px solid var(--border-subtle)',
        }}
      >
        <div style={{ fontSize: '15px', fontWeight: 800, color: 'var(--text-primary)' }}>
          {asset.name}
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1.25rem', marginTop: '0.45rem', fontSize: '12px', color: 'var(--text-muted)' }}>
          <span>TAG: <strong style={{ color: 'var(--primary)', fontFamily: 'var(--font-mono)' }}>{asset.assetCode}</strong></span>
          <span>SERIAL: <strong style={{ fontFamily: 'var(--font-mono)' }}>{asset.serialNumber || 'N/A'}</strong></span>
          <span>MODEL: <strong>{asset.model || 'Standard Edition'}</strong></span>
          <span>CURRENT: <strong style={{ color: 'var(--text-primary)' }}>{asset.status}</strong></span>
        </div>
      </div>

      {loading ? (
        <div style={{ textAlign: 'center', padding: '3rem 1.5rem', color: 'var(--text-muted)' }}>
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '0.75rem' }}>
            <svg className="animate-spin" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="var(--primary)" strokeWidth="2.5">
              <path d="M21 12a9 9 0 1 1-6.219-8.56" />
            </svg>
            <span style={{ fontSize: '13px', fontWeight: 500 }}>Synchronizing lifetime audit ledger...</span>
          </div>
        </div>
      ) : historyItems.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '3rem 1.5rem', color: 'var(--text-muted)', fontSize: '13px' }}>
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.6rem' }}>
            <Icon name="event_busy" size={32} color="var(--text-outline)" />
            <span>No lifecycle audit events recorded for this device yet.</span>
          </div>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', paddingLeft: '1rem', position: 'relative' }}>
          {/* Vertical Connecting Rail */}
          <div
            style={{
              position: 'absolute',
              left: '21px',
              top: '12px',
              bottom: '12px',
              width: '2px',
              background: 'linear-gradient(180deg, var(--primary) 0%, #cbd5e1 100%)',
              zIndex: 0,
            }}
          />

          {historyItems.map((event, idx) => (
            <div
              key={event.id || idx}
              style={{
                display: 'flex',
                alignItems: 'flex-start',
                gap: '1.15rem',
                position: 'relative',
                zIndex: 1,
              }}
            >
              {/* Timeline Bullet Node */}
              <div
                style={{
                  width: '24px',
                  height: '24px',
                  borderRadius: '50%',
                  background: '#ffffff',
                  border: '2.5px solid var(--primary)',
                  boxShadow: '0 0 0 3px rgba(16, 185, 129, 0.15)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                  marginTop: '2px',
                }}
              >
                <Icon name={getActionIcon(event.action)} size={12} color="var(--primary)" />
              </div>

              {/* Event Content Box */}
              <div
                style={{
                  flex: 1,
                  background: '#ffffff',
                  border: '1px solid var(--border-subtle)',
                  borderRadius: '12px',
                  padding: '0.9rem 1.15rem',
                  boxShadow: 'var(--shadow-xs)',
                  transition: 'border-color 0.15s ease',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.5rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.55rem' }}>
                    <span style={{ fontWeight: 800, fontSize: '13.5px', color: 'var(--text-primary)' }}>
                      {event.action}
                    </span>
                    {event.performedBy && (
                      <span
                        style={{
                          fontSize: '11px',
                          color: 'var(--text-muted)',
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '3px',
                          background: '#f8fafc',
                          border: '1px solid #e2e8f0',
                          padding: '1px 6px',
                          borderRadius: '6px',
                        }}
                      >
                        <Icon name="person" size={11} color="var(--text-outline)" />
                        <span>
                          {event.performedBy.firstName
                            ? `${event.performedBy.firstName} ${event.performedBy.lastName || ''}`.trim()
                            : event.performedBy.email.split('@')[0]}
                        </span>
                      </span>
                    )}
                  </div>
                  <span style={{ fontSize: '11px', color: 'var(--text-outline)', fontWeight: 500 }}>
                    {formatDate(event.createdAt)}
                  </span>
                </div>

                <p style={{ fontSize: '12.5px', color: 'var(--text-secondary)', marginTop: '0.35rem', lineHeight: 1.45 }}>
                  {event.description || 'Status update logged in inventory ledger.'}
                </p>

                {(event.previousStatus || event.newStatus) && (
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginTop: '0.55rem' }}>
                    {event.previousStatus && (
                      <Badge variant={event.previousStatus}>{event.previousStatus}</Badge>
                    )}
                    <Icon name="arrow_forward" size={13} color="var(--text-outline)" />
                    {event.newStatus && (
                      <Badge variant={event.newStatus}>{event.newStatus}</Badge>
                    )}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </Modal>
  );
}

export default AssetLifecycleModal;
