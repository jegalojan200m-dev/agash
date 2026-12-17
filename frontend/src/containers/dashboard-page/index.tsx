'use client';

import React from 'react';
import Link from 'next/link';
import { AppShell } from '../../components/AppShell';
import { Badge } from '../../components/Badge';
import { Button } from '../../components/Button';
import { Icon } from '../../components/Icon';
import { useDashboardPage } from './hooks/useDashboardPage';
import { formatDate } from '../assets-page/utils/asset-filters';
import { CategoryDonutChart } from './components/CategoryDonutChart';
import { QuickNavTabsCard } from './components/QuickNavTabsCard';
import { StatusDistributionCards } from './components/StatusDistributionCards';
import { EmployeeDashboard } from './components/EmployeeDashboard';
import { authService } from '../../services/auth/auth.service';
import { UserProfile } from '../../types/auth.types';

export function DashboardPageContainer() {
  const [currentUser, setCurrentUser] = React.useState<UserProfile | null>(() => {
    return typeof window !== 'undefined' ? authService.getCurrentSessionUser() : null;
  });

  React.useEffect(() => {
    const user = authService.getCurrentSessionUser();
    if (user) {
      setCurrentUser(user);
    } else {
      authService.getCurrentUser().then(setCurrentUser).catch(() => {});
    }
  }, []);

  const isEmployee = currentUser?.role?.toUpperCase() === 'EMPLOYEE';
  const { data, loading, error } = useDashboardPage({ enabled: !isEmployee });

  if (isEmployee) {
    return <EmployeeDashboard user={currentUser} />;
  }

  if (loading && !data) {
    return (
      <AppShell
        title="Overview & Hardware Estate"
        description="Live status of physical enterprise assets, custody chains, and automated return intake across all employees."
      >
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
            gap: '1.4rem',
            marginBottom: '2.25rem',
          }}
        >
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="card" style={{ height: '148px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div>
                  <div className="skeleton" style={{ width: '120px', height: '14px', marginBottom: '10px' }} />
                  <div className="skeleton" style={{ width: '80px', height: '36px' }} />
                </div>
                <div className="skeleton" style={{ width: '46px', height: '46px', borderRadius: '12px' }} />
              </div>
              <div className="skeleton" style={{ width: '100%', height: '12px' }} />
            </div>
          ))}
        </div>

        <div className="card" style={{ marginBottom: '2.25rem', height: '100px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
          <div className="skeleton" style={{ width: '220px', height: '18px' }} />
          <div className="skeleton" style={{ width: '100%', height: '12px', borderRadius: '9999px' }} />
          <div className="skeleton" style={{ width: '60%', height: '14px' }} />
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))',
            gap: '1.5rem',
            marginBottom: '2.25rem',
          }}
        >
          <div className="card" style={{ height: '320px' }}>
            <div className="skeleton" style={{ width: '180px', height: '18px', marginBottom: '20px' }} />
            <div className="skeleton" style={{ width: '180px', height: '180px', borderRadius: '50%', margin: '0 auto' }} />
          </div>
          <div className="card" style={{ height: '320px' }}>
            <div className="skeleton" style={{ width: '180px', height: '18px', marginBottom: '20px' }} />
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {[1, 2, 3, 4].map((n) => (
                <div key={n} className="skeleton" style={{ width: '100%', height: '48px', borderRadius: '10px' }} />
              ))}
            </div>
          </div>
        </div>
      </AppShell>
    );
  }

  const summary = data?.summary;
  const categories = data?.assetsByCategory || [];
  const recentAssignments = data?.recentAssignments || [];

  const totalAssets = summary?.totalAssets || 0;
  const assignedAssets = summary?.assignedAssets || 0;
  const availableAssets = summary?.availableAssets || 0;
  const attentionAssets =
    (summary?.damagedAssets || 0) + (summary?.underRepairAssets || 0) + (summary?.lostAssets || 0);

  const utilizationRate = totalAssets > 0 ? Math.round((assignedAssets / totalAssets) * 100) : 0;
  const availableRate = totalAssets > 0 ? Math.round((availableAssets / totalAssets) * 100) : 0;

  return (
    <AppShell
      title="Overview & Hardware Estate"
      description="Live status of physical enterprise assets, custody chains, and automated return intake across all employees."
      actions={
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
          <Link href="/requests">
            <Button variant="ghost" size="md">
              <Icon name="confirmation_number" size={17} />
              <span>Requests &amp; Tickets</span>
            </Button>
          </Link>
          <Link href="/assignments">
            <Button variant="primary" size="md">
              <Icon name="add_circle" size={17} color="#ffffff" />
              <span>Assign Asset</span>
            </Button>
          </Link>
        </div>
      }
    >
      {error && (
        <div
          style={{
            padding: '1rem 1.25rem',
            borderRadius: '14px',
            background: 'var(--error-bg)',
            border: '1px solid var(--error-border)',
            color: 'var(--error)',
            marginBottom: '1.5rem',
            fontSize: '13px',
            display: 'flex',
            alignItems: 'center',
            gap: '0.75rem',
            boxShadow: 'var(--shadow-sm)',
          }}
        >
          <Icon name="error" size={20} color="var(--error)" />
          <span style={{ fontWeight: 600 }}>{error}</span>
        </div>
      )}

      {/* 4 KPI Executive Metric Cards */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
          gap: '1.4rem',
          marginBottom: '2.25rem',
        }}
      >
        {/* KPI 1: Total Hardware */}
        <div className="kpi-card" style={{ '--card-accent': 'linear-gradient(90deg, #10b981 0%, #059669 100%)' } as any}>
          <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
            <div>
              <span style={{ fontSize: '11.5px', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                Total Hardware Estate
              </span>
              <div
                className="font-headline"
                style={{ fontSize: '38px', lineHeight: 1.1, color: 'var(--text-primary)', fontWeight: 800, marginTop: '0.4rem' }}
              >
                {totalAssets}
              </div>
            </div>
            <div className="kpi-icon-box" style={{ background: '#ecfdf5' }}>
              <Icon name="inventory_2" size={24} color="#059669" />
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: '1.4rem', paddingTop: '0.85rem', borderTop: '1px solid var(--border-subtle)', fontSize: '12px' }}>
            <span style={{ color: '#059669', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '4px' }}>
              <Icon name="trending_up" size={15} color="#059669" />
              <span>100% Tracked</span>
            </span>
            <span style={{ color: 'var(--text-muted)', fontWeight: 500 }}>All Registered Assets</span>
          </div>
        </div>

        {/* KPI 2: Currently Deployed */}
        <div className="kpi-card" style={{ '--card-accent': 'linear-gradient(90deg, #3b82f6 0%, #2563eb 100%)' } as any}>
          <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
            <div>
              <span style={{ fontSize: '11.5px', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                Active Custody
              </span>
              <div
                className="font-headline"
                style={{ fontSize: '38px', lineHeight: 1.1, color: '#2563eb', fontWeight: 800, marginTop: '0.4rem' }}
              >
                {assignedAssets}
              </div>
            </div>
            <div className="kpi-icon-box" style={{ background: '#eff6ff' }}>
              <Icon name="how_to_reg" size={24} color="#2563eb" />
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: '1.4rem', paddingTop: '0.85rem', borderTop: '1px solid var(--border-subtle)', fontSize: '12px' }}>
            <span style={{ color: '#2563eb', fontWeight: 700 }}>
              {utilizationRate}% Fleet Deployed
            </span>
            <span style={{ color: 'var(--text-muted)', fontWeight: 500 }}>Active Personnel</span>
          </div>
        </div>

        {/* KPI 3: Available in Depot */}
        <div className="kpi-card" style={{ '--card-accent': 'linear-gradient(90deg, #06b6d4 0%, #0891b2 100%)' } as any}>
          <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
            <div>
              <span style={{ fontSize: '11.5px', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                Available in Depot
              </span>
              <div
                className="font-headline"
                style={{ fontSize: '38px', lineHeight: 1.1, color: '#0891b2', fontWeight: 800, marginTop: '0.4rem' }}
              >
                {availableAssets}
              </div>
            </div>
            <div className="kpi-icon-box" style={{ background: '#ecfeff' }}>
              <Icon name="warehouse" size={24} color="#0891b2" />
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: '1.4rem', paddingTop: '0.85rem', borderTop: '1px solid var(--border-subtle)', fontSize: '12px' }}>
            <span style={{ color: '#0891b2', fontWeight: 700 }}>
              {availableRate}% Ready for Check-out
            </span>
            <span style={{ color: 'var(--text-muted)', fontWeight: 500 }}>Pre-configured</span>
          </div>
        </div>

        {/* KPI 4: Pending / Maint */}
        <div className="kpi-card" style={{ '--card-accent': 'linear-gradient(90deg, #f59e0b 0%, #d97706 100%)' } as any}>
          <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
            <div>
              <span style={{ fontSize: '11.5px', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                Maintenance &amp; Returns
              </span>
              <div
                className="font-headline"
                style={{ fontSize: '38px', lineHeight: 1.1, color: attentionAssets > 0 ? '#d97706' : '#059669', fontWeight: 800, marginTop: '0.4rem' }}
              >
                {attentionAssets}
              </div>
            </div>
            <div className="kpi-icon-box" style={{ background: '#fffbeb' }}>
              <Icon name="build_circle" size={24} color="#d97706" />
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: '1.4rem', paddingTop: '0.85rem', borderTop: '1px solid var(--border-subtle)', fontSize: '12px' }}>
            <span style={{ color: attentionAssets > 0 ? '#d97706' : '#059669', fontWeight: 700 }}>
              {attentionAssets > 0 ? `${attentionAssets} Units In Service` : 'Zero Faults'}
            </span>
            <span style={{ color: 'var(--text-muted)', fontWeight: 500 }}>Grading Queue</span>
          </div>
        </div>
      </div>

      {/* Visual Fleet Status Breakdown Bar */}
      <div className="card" style={{ marginBottom: '2.25rem', padding: '1.5rem 1.75rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.85rem' }}>
          <div>
            <span className="font-headline" style={{ fontSize: '15px', fontWeight: 800, color: 'var(--text-primary)' }}>
              Hardware Fleet Utilization Meter
            </span>
            <span style={{ fontSize: '12px', color: 'var(--text-muted)', marginLeft: '8px' }}>
              Total physical estate: {totalAssets} units
            </span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <span style={{ fontSize: '12px', fontWeight: 700, color: '#047857', background: '#ecfdf5', padding: '2px 8px', borderRadius: '6px', border: '1px solid #a7f3d0' }}>
              {utilizationRate}% Utilization
            </span>
          </div>
        </div>

        {/* Multi-segment progress bar */}
        <div
          style={{
            height: '12px',
            width: '100%',
            borderRadius: '9999px',
            background: '#e2e8f0',
            display: 'flex',
            overflow: 'hidden',
            marginBottom: '1rem',
            boxShadow: 'inset 0 1px 2px rgba(15, 23, 42, 0.08)',
          }}
        >
          <div style={{ width: `${totalAssets > 0 ? (assignedAssets / totalAssets) * 100 : 40}%`, background: 'linear-gradient(90deg, #3b82f6, #2563eb)' }} title="Assigned" />
          <div style={{ width: `${totalAssets > 0 ? (availableAssets / totalAssets) * 100 : 50}%`, background: 'linear-gradient(90deg, #10b981, #059669)' }} title="Available" />
          <div style={{ width: `${totalAssets > 0 ? (attentionAssets / totalAssets) * 100 : 10}%`, background: 'linear-gradient(90deg, #f59e0b, #d97706)' }} title="Attention" />
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '1.75rem', flexWrap: 'wrap', fontSize: '12.5px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <span style={{ width: '9px', height: '9px', borderRadius: '50%', background: '#3b82f6', boxShadow: '0 0 6px rgba(59, 130, 246, 0.5)' }} />
            <span style={{ color: 'var(--text-primary)', fontWeight: 600 }}>Active Custody ({assignedAssets})</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <span style={{ width: '9px', height: '9px', borderRadius: '50%', background: '#10b981', boxShadow: '0 0 6px rgba(16, 185, 129, 0.5)' }} />
            <span style={{ color: 'var(--text-primary)', fontWeight: 600 }}>In Storage Depot ({availableAssets})</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <span style={{ width: '9px', height: '9px', borderRadius: '50%', background: '#f59e0b', boxShadow: '0 0 6px rgba(245, 158, 11, 0.5)' }} />
            <span style={{ color: 'var(--text-primary)', fontWeight: 600 }}>Maintenance / Grading ({attentionAssets})</span>
          </div>
        </div>
      </div>

      {/* Analytics & Quick Access Navigation Grid */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))',
          gap: '1.5rem',
          marginBottom: '2.25rem',
          alignItems: 'stretch',
        }}
      >
        <div style={{ minWidth: '320px', display: 'flex', flexDirection: 'column' }}>
          <CategoryDonutChart categories={categories} totalAssets={totalAssets} />
        </div>
        <div style={{ minWidth: '320px', display: 'flex', flexDirection: 'column' }}>
          <QuickNavTabsCard />
        </div>
      </div>

      {/* Comprehensive Analytics & Lifecycle Breakdown - Inspired by HRDashboard */}
      <StatusDistributionCards
        totalAssets={totalAssets}
        assignedAssets={assignedAssets}
        availableAssets={availableAssets}
        damagedAssets={summary?.damagedAssets || 0}
        underRepairAssets={summary?.underRepairAssets || 0}
        lostAssets={summary?.lostAssets || 0}
        utilizationRate={utilizationRate}
      />

      {/* Rapid Technician Operations Dock */}
      <div className="card" style={{ marginBottom: '2.25rem', padding: '1.5rem 1.75rem' }}>
        <div style={{ marginBottom: '1.25rem' }}>
          <h2 className="font-headline" style={{ fontSize: '16.5px', color: 'var(--text-primary)', margin: 0, fontWeight: 800 }}>
            Technician Operations Dock
          </h2>
          <p style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '0.2rem' }}>
            Common physical asset custody and logistics workflows
          </p>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1rem' }}>
          <Link
            href="/assets"
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '1rem 1.25rem',
              background: '#ffffff',
              border: '1px solid var(--border-default)',
              borderRadius: '12px',
              transition: 'all 0.18s cubic-bezier(0.16, 1, 0.3, 1)',
              boxShadow: 'var(--shadow-xs)',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.borderColor = 'var(--primary)';
              e.currentTarget.style.background = '#f0fdf4';
              e.currentTarget.style.transform = 'translateY(-2px)';
              e.currentTarget.style.boxShadow = 'var(--shadow-md)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.borderColor = 'var(--border-default)';
              e.currentTarget.style.background = '#ffffff';
              e.currentTarget.style.transform = 'translateY(0)';
              e.currentTarget.style.boxShadow = 'var(--shadow-xs)';
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.95rem' }}>
              <div
                style={{
                  width: '42px',
                  height: '42px',
                  borderRadius: '11px',
                  background: '#ecfdf5',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                }}
              >
                <Icon name="qr_code_scanner" size={22} color="#059669" />
              </div>
              <div>
                <div style={{ fontSize: '13.5px', fontWeight: 700, color: 'var(--text-primary)' }}>
                  Register &amp; Tag New Asset
                </div>
                <div style={{ fontSize: '11.5px', color: 'var(--text-muted)' }}>
                  Add hardware device, model, &amp; serial
                </div>
              </div>
            </div>
            <Icon name="chevron_right" size={20} color="var(--text-outline)" />
          </Link>

          <Link
            href="/assignments"
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '1rem 1.25rem',
              background: '#ffffff',
              border: '1px solid var(--border-default)',
              borderRadius: '12px',
              transition: 'all 0.18s cubic-bezier(0.16, 1, 0.3, 1)',
              boxShadow: 'var(--shadow-xs)',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.borderColor = 'var(--tertiary)';
              e.currentTarget.style.background = '#eff6ff';
              e.currentTarget.style.transform = 'translateY(-2px)';
              e.currentTarget.style.boxShadow = 'var(--shadow-md)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.borderColor = 'var(--border-default)';
              e.currentTarget.style.background = '#ffffff';
              e.currentTarget.style.transform = 'translateY(0)';
              e.currentTarget.style.boxShadow = 'var(--shadow-xs)';
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.95rem' }}>
              <div
                style={{
                  width: '42px',
                  height: '42px',
                  borderRadius: '11px',
                  background: '#eff6ff',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                }}
              >
                <Icon name="assignment_ind" size={22} color="#2563eb" />
              </div>
              <div>
                <div style={{ fontSize: '13.5px', fontWeight: 700, color: 'var(--text-primary)' }}>
                  Provision to Employee
                </div>
                <div style={{ fontSize: '11.5px', color: 'var(--text-muted)' }}>
                  Assign equipment to employee
                </div>
              </div>
            </div>
            <Icon name="chevron_right" size={20} color="var(--text-outline)" />
          </Link>

          <Link
            href="/returns"
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '1rem 1.25rem',
              background: '#ffffff',
              border: '1px solid var(--border-default)',
              borderRadius: '12px',
              transition: 'all 0.18s cubic-bezier(0.16, 1, 0.3, 1)',
              boxShadow: 'var(--shadow-xs)',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.borderColor = '#d97706';
              e.currentTarget.style.background = '#fffbeb';
              e.currentTarget.style.transform = 'translateY(-2px)';
              e.currentTarget.style.boxShadow = 'var(--shadow-md)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.borderColor = 'var(--border-default)';
              e.currentTarget.style.background = '#ffffff';
              e.currentTarget.style.transform = 'translateY(0)';
              e.currentTarget.style.boxShadow = 'var(--shadow-xs)';
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.95rem' }}>
              <div
                style={{
                  width: '42px',
                  height: '42px',
                  borderRadius: '11px',
                  background: '#fffbeb',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                }}
              >
                <Icon name="assignment_return" size={22} color="#d97706" />
              </div>
              <div>
                <div style={{ fontSize: '13.5px', fontWeight: 700, color: 'var(--text-primary)' }}>
                  Equipment Intake &amp; Grading
                </div>
                <div style={{ fontSize: '11.5px', color: 'var(--text-muted)' }}>
                  Inspect condition and return to pool
                </div>
              </div>
            </div>
            <Icon name="chevron_right" size={20} color="var(--text-outline)" />
          </Link>
        </div>
      </div>

      {/* Recent Equipment Custody Transitions */}
      <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
        <div
          style={{
            padding: '1.35rem 1.75rem',
            borderBottom: '1px solid var(--border-subtle)',
            background: '#ffffff',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <div>
            <h2 className="font-headline" style={{ fontSize: '16.5px', color: 'var(--text-primary)', margin: 0, fontWeight: 800 }}>
              Recent Custody Transitions
            </h2>
            <p style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '0.2rem' }}>
              Latest equipment provisions, returns, and status updates across all pods
            </p>
          </div>
          <Link
            href="/assignments"
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '4px',
              color: 'var(--primary)',
              fontSize: '13px',
              fontWeight: 700,
            }}
          >
            <span>View All Records</span>
            <Icon name="arrow_forward" size={16} color="var(--primary)" />
          </Link>
        </div>

        <div className="table-container" style={{ border: 'none', borderRadius: 0, boxShadow: 'none' }}>
          <table className="data-table">
            <thead>
              <tr>
                <th>Device &amp; Tag</th>
                <th>Employee Custodian</th>
                <th>Serial / Model</th>
                <th>Assignment Date</th>
                <th>Custody State</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {recentAssignments.length === 0 ? (
                <tr>
                  <td colSpan={6} style={{ textAlign: 'center', padding: '3.5rem 1.5rem', color: 'var(--text-muted)' }}>
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.6rem' }}>
                      <Icon name="inventory" size={32} color="var(--text-outline)" />
                      <span style={{ fontSize: '13px', fontWeight: 600 }}>No custody transitions logged yet.</span>
                    </div>
                  </td>
                </tr>
              ) : (
                recentAssignments.map((asg) => (
                  <tr key={asg.id}>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
                        <div
                          style={{
                            width: '38px',
                            height: '38px',
                            background: '#eff6ff',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            borderRadius: '10px',
                            boxShadow: 'var(--shadow-xs)',
                            flexShrink: 0,
                          }}
                        >
                          <Icon name="laptop_mac" size={20} color="#2563eb" />
                        </div>
                        <div>
                          <div style={{ fontWeight: 700, color: 'var(--text-primary)', fontSize: '13.5px' }}>
                            {asg.asset?.name || 'Device'}
                          </div>
                          <span
                            style={{
                              fontFamily: 'var(--font-mono)',
                              fontSize: '11px',
                              fontWeight: 700,
                              color: 'var(--primary)',
                              background: '#ecfdf5',
                              border: '1px solid #a7f3d0',
                              padding: '1px 5px',
                              borderRadius: '4px',
                            }}
                          >
                            {asg.asset?.assetCode || asg.assetId}
                          </span>
                        </div>
                      </div>
                    </td>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
                        <div className="avatar-circle">
                          {asg.employee?.firstName ? asg.employee.firstName.charAt(0).toUpperCase() : 'E'}
                        </div>
                        <div>
                          <div style={{ fontWeight: 700, color: 'var(--text-primary)', fontSize: '13px' }}>
                            {asg.employee?.firstName} {asg.employee?.lastName}
                          </div>
                          <div style={{ fontSize: '11.5px', color: 'var(--text-muted)' }}>
                            {asg.employee?.department || asg.employee?.email}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td>
                      <span className="serial-pill">
                        {asg.asset?.model || asg.asset?.serialNumber || 'Enterprise Kit'}
                      </span>
                    </td>
                    <td style={{ color: 'var(--text-muted)', fontSize: '12.5px' }}>
                      {formatDate(asg.assignedAt)}
                    </td>
                    <td>
                      <Badge variant={asg.status}>{asg.status}</Badge>
                    </td>
                    <td style={{ textAlign: 'right' }}>
                      <Link href="/assignments">
                        <Button variant="secondary" size="sm">
                          View Custody
                        </Button>
                      </Link>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </AppShell>
  );
}

export default DashboardPageContainer;
