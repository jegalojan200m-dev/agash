'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { Icon } from '../../../components/Icon';
import { authService } from '../../../services/auth/auth.service';

interface NavTabItem {
  title: string;
  href: string;
  icon: string;
  badge: string;
  description: string;
  accentColor: string;
  bgColor: string;
  adminOnly?: boolean;
}

const NAV_TABS: NavTabItem[] = [
  {
    title: 'Hardware Assets',
    href: '/assets',
    icon: 'inventory_2',
    badge: 'Live',
    description: 'Fleet inventory & physical devices',
    accentColor: '#10b981',
    bgColor: '#ecfdf5',
  },
  {
    title: 'Custody Assignments',
    href: '/assignments',
    icon: 'sync_alt',
    badge: 'Custody',
    description: 'Staff checkouts & active handovers',
    accentColor: '#3b82f6',
    bgColor: '#eff6ff',
  },
  {
    title: 'Intake & Returns',
    href: '/returns',
    icon: 'assignment_return',
    badge: 'Intake',
    description: 'Hardware returns & storage intake',
    accentColor: '#f59e0b',
    bgColor: '#fffbeb',
  },
  {
    title: 'Employees',
    href: '/employees',
    icon: 'badge',
    badge: 'Directory',
    description: 'Staff profiles & hardware custody',
    accentColor: '#8b5cf6',
    bgColor: '#f5f3ff',
  },
  {
    title: 'Device Categories',
    href: '/categories',
    icon: 'category',
    badge: 'Taxonomy',
    description: 'Equipment models & active stock',
    accentColor: '#06b6d4',
    bgColor: '#ecfeff',
  },
  {
    title: 'User Accounts',
    href: '/users',
    icon: 'manage_accounts',
    badge: 'Admin',
    description: 'System credentials & logins',
    accentColor: '#ec4899',
    bgColor: '#fdf2f8',
    adminOnly: true,
  },
];

export function QuickNavTabsCard() {
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    const user = authService.getCurrentSessionUser();
    setIsAdmin(user?.role === 'ADMIN');
  }, []);

  const visibleTabs = NAV_TABS.filter((tab) => !tab.adminOnly || isAdmin);

  return (
    <div
      style={{
        background: 'rgba(255, 255, 255, 0.92)',
        backdropFilter: 'blur(16px)',
        WebkitBackdropFilter: 'blur(16px)',
        borderRadius: '16px',
        border: '1px solid rgba(226, 232, 240, 0.8)',
        padding: '1.5rem 1.65rem',
        boxShadow: 'var(--shadow-glass)',
        display: 'flex',
        flexDirection: 'column',
        height: '100%',
      }}
    >
      {/* Header */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginBottom: '1rem',
          paddingBottom: '0.75rem',
          borderBottom: '1px solid var(--border-subtle)',
        }}
      >
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span
              style={{
                width: '8px',
                height: '8px',
                borderRadius: '50%',
                background: 'var(--primary)',
                boxShadow: '0 0 6px rgba(16, 185, 129, 0.6)',
              }}
            />
            <h3
              className="font-headline"
              style={{
                fontSize: '17px',
                fontWeight: 800,
                color: 'var(--text-primary)',
                margin: 0,
                letterSpacing: '-0.02em',
              }}
            >
              System Modules &amp; Tabs
            </h3>
          </div>
          <p style={{ fontSize: '12px', color: 'var(--text-secondary)', marginTop: '0.2rem', marginLeft: '16px' }}>
            Direct access to operations, fleet tracking, and governance modules
          </p>
        </div>

        <span
          style={{
            fontSize: '11px',
            fontWeight: 700,
            padding: '2px 8px',
            borderRadius: '9999px',
            background: '#ecfdf5',
            color: '#059669',
            border: '1px solid #a7f3d0',
          }}
        >
          {visibleTabs.length} Modules
        </span>
      </div>

      {/* Tabs Grid */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
          gap: '0.75rem',
          marginTop: '0.25rem',
          flex: 1,
        }}
      >
        {visibleTabs.map((tab) => (
          <Link
            key={tab.href}
            href={tab.href}
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '0.75rem 0.9rem',
              borderRadius: '11px',
              border: '1px solid var(--border-subtle)',
              background: '#ffffff',
              textDecoration: 'none',
              transition: 'all 0.18s cubic-bezier(0.16, 1, 0.3, 1)',
              boxShadow: '0 1px 3px rgba(15, 23, 42, 0.04)',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.borderColor = tab.accentColor;
              e.currentTarget.style.transform = 'translateY(-2px)';
              e.currentTarget.style.boxShadow = `0 6px 16px -2px ${tab.accentColor}25`;
              e.currentTarget.style.background = `${tab.bgColor}50`;
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.borderColor = 'var(--border-subtle)';
              e.currentTarget.style.transform = 'translateY(0)';
              e.currentTarget.style.boxShadow = '0 1px 3px rgba(15, 23, 42, 0.04)';
              e.currentTarget.style.background = '#ffffff';
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', minWidth: 0 }}>
              <div
                style={{
                  width: '36px',
                  height: '36px',
                  borderRadius: '9px',
                  background: tab.bgColor,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                  border: `1px solid ${tab.accentColor}30`,
                }}
              >
                <Icon name={tab.icon} size={19} color={tab.accentColor} />
              </div>
              <div style={{ minWidth: 0 }}>
                <div
                  style={{
                    fontSize: '13px',
                    fontWeight: 700,
                    color: 'var(--text-primary)',
                    whiteSpace: 'nowrap',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                  }}
                >
                  {tab.title}
                </div>
                <div
                  style={{
                    fontSize: '11px',
                    color: 'var(--text-muted)',
                    whiteSpace: 'nowrap',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                  }}
                >
                  {tab.description}
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '4px', flexShrink: 0, marginLeft: '6px' }}>
              <span
                style={{
                  fontSize: '10px',
                  fontWeight: 700,
                  padding: '1px 6px',
                  borderRadius: '9999px',
                  background: tab.bgColor,
                  color: tab.accentColor,
                  border: `1px solid ${tab.accentColor}30`,
                }}
              >
                {tab.badge}
              </span>
              <Icon name="chevron_right" size={16} color="var(--text-outline)" />
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}

export default QuickNavTabsCard;
