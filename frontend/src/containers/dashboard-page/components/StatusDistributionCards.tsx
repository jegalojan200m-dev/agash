'use client';

import React from 'react';
import Link from 'next/link';
import { Icon } from '../../../components/Icon';

export interface StatusDistributionCardsProps {
  totalAssets: number;
  assignedAssets: number;
  availableAssets: number;
  damagedAssets: number;
  underRepairAssets: number;
  lostAssets: number;
  utilizationRate: number;
}

export function StatusDistributionCards({
  totalAssets,
  assignedAssets,
  availableAssets,
  damagedAssets,
  underRepairAssets,
  lostAssets,
  utilizationRate,
}: StatusDistributionCardsProps) {
  const total = Math.max(totalAssets, 1);
  const maintCount = damagedAssets + underRepairAssets + lostAssets;

  const statusItems = [
    {
      label: 'Active in Custody',
      count: assignedAssets,
      color: '#3b82f6',
      percent: Math.round((assignedAssets / total) * 100),
    },
    {
      label: 'Available in Storage',
      count: availableAssets,
      color: '#10b981',
      percent: Math.round((availableAssets / total) * 100),
    },
    {
      label: 'Under Maintenance',
      count: underRepairAssets,
      color: '#f59e0b',
      percent: Math.round((underRepairAssets / total) * 100),
    },
    {
      label: 'Damaged / Lost',
      count: damagedAssets + lostAssets,
      color: '#ef4444',
      percent: Math.round(((damagedAssets + lostAssets) / total) * 100),
    },
  ];

  const workforceItems = [
    {
      label: 'Active Custody Deployments',
      countText: `${assignedAssets} units`,
      color: '#3b82f6',
      percent: Math.round((assignedAssets / total) * 100),
    },
    {
      label: 'Immediate Ready Reserve',
      countText: `${availableAssets} units`,
      color: '#059669',
      percent: Math.round((availableAssets / total) * 100),
    },
    {
      label: 'Grading & Return Queue',
      countText: `${maintCount} units`,
      color: '#d97706',
      percent: Math.round((maintCount / total) * 100),
    },
    {
      label: 'Overall Fleet Utilization',
      countText: `${utilizationRate}%`,
      color: '#7c3aed',
      percent: Math.min(100, Math.max(0, utilizationRate)),
    },
  ];

  return (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
        gap: '1.5rem',
        marginBottom: '2.25rem',
      }}
    >
      {/* Card 1: Asset Status Distribution with Progress Bars */}
      <div
        className="card"
        style={{
          borderRadius: '16px',
          background: '#ffffff',
          boxShadow: 'var(--shadow-glass)',
          padding: '1.5rem',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.15rem' }}>
          <div>
            <h3
              className="font-headline"
              style={{ fontSize: '16px', fontWeight: 800, color: 'var(--text-primary)', margin: 0 }}
            >
              Lifecycle Status Distribution
            </h3>
            <p style={{ fontSize: '12px', color: 'var(--text-secondary)', marginTop: '0.2rem' }}>
              Operational tracking across all hardware
            </p>
          </div>
          <Link
            href="/assets"
            style={{
              fontSize: '12px',
              fontWeight: 700,
              color: 'var(--primary)',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '3px',
            }}
          >
            <span>Filter</span>
            <Icon name="arrow_forward" size={14} color="var(--primary)" />
          </Link>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.95rem' }}>
          {statusItems.map((item, idx) => (
            <div key={idx} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.5rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
                <div
                  style={{
                    width: '10px',
                    height: '10px',
                    borderRadius: '50%',
                    backgroundColor: item.color,
                    boxShadow: `0 0 6px ${item.color}80`,
                    flexShrink: 0,
                  }}
                />
                <span style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-primary)' }}>
                  {item.label}
                </span>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
                <span style={{ fontSize: '13.5px', fontWeight: 800, color: item.color, minWidth: '24px', textAlign: 'right' }}>
                  {item.count}
                </span>
                <span style={{ fontSize: '11px', fontWeight: 600, color: 'var(--text-muted)', minWidth: '38px', textAlign: 'right' }}>
                  ({item.percent}%)
                </span>
                <div
                  style={{
                    width: '70px',
                    height: '7px',
                    borderRadius: '9999px',
                    background: '#e2e8f0',
                    overflow: 'hidden',
                  }}
                >
                  <div
                    style={{
                      width: `${Math.min(100, Math.max(item.count > 0 ? 4 : 0, item.percent))}%`,
                      height: '100%',
                      background: item.color,
                      borderRadius: '9999px',
                      transition: 'width 0.4s ease',
                    }}
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Card 2: Workforce & Custody Analytics with Progress Meters */}
      <div
        className="card"
        style={{
          borderRadius: '16px',
          background: '#ffffff',
          boxShadow: 'var(--shadow-glass)',
          padding: '1.5rem',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.15rem' }}>
          <div>
            <h3
              className="font-headline"
              style={{ fontSize: '16px', fontWeight: 800, color: 'var(--text-primary)', margin: 0 }}
            >
              Custody &amp; Fleet Analytics
            </h3>
            <p style={{ fontSize: '12px', color: 'var(--text-secondary)', marginTop: '0.2rem' }}>
              Personnel provisioning ratios &amp; velocity
            </p>
          </div>
          <Link
            href="/employees"
            style={{
              fontSize: '12px',
              fontWeight: 700,
              color: 'var(--primary)',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '3px',
            }}
          >
            <span>Directory</span>
            <Icon name="arrow_forward" size={14} color="var(--primary)" />
          </Link>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.95rem' }}>
          {workforceItems.map((wf, idx) => (
            <div key={idx} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.5rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
                <div style={{ width: '10px', height: '10px', borderRadius: '50%', background: wf.color, boxShadow: `0 0 6px ${wf.color}80`, flexShrink: 0 }} />
                <span style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-primary)' }}>
                  {wf.label}
                </span>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
                <span style={{ fontSize: '13.5px', fontWeight: 800, color: wf.color, minWidth: '60px', textAlign: 'right' }}>
                  {wf.countText}
                </span>
                <div
                  style={{
                    width: '70px',
                    height: '7px',
                    borderRadius: '9999px',
                    background: '#e2e8f0',
                    overflow: 'hidden',
                  }}
                >
                  <div
                    style={{
                      width: `${Math.min(100, Math.max(wf.percent > 0 ? 4 : 0, wf.percent))}%`,
                      height: '100%',
                      background: wf.color,
                      borderRadius: '9999px',
                      transition: 'width 0.4s ease',
                    }}
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default StatusDistributionCards;
