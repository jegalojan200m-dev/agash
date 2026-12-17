'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { authService } from '../../services/auth/auth.service';
import { UserProfile } from '../../types/auth.types';
import { Icon } from '../Icon';

export interface SidebarProps {
  isOpen?: boolean;
  onClose?: () => void;
}

interface NavSection {
  title: string;
  items: {
    label: string;
    href: string;
    icon: string;
    badge?: string;
  }[];
}

const navSections: NavSection[] = [
  {
    title: 'Operations & Fleet',
    items: [
      { label: 'Dashboard', href: '/dashboard', icon: 'space_dashboard' },
      { label: 'Hardware Assets', href: '/assets', icon: 'inventory_2', badge: 'Live' },
      { label: 'Requests & Tickets', href: '/requests', icon: 'confirmation_number', badge: 'Alerts' },
      { label: 'Custody Assignments', href: '/assignments', icon: 'sync_alt' },
      { label: 'Intake & Returns', href: '/returns', icon: 'assignment_return' },
    ],
  },
  {
    title: 'Directory & Governance',
    items: [
      { label: 'Staff Directory', href: '/employees', icon: 'badge' },
      { label: 'Device Categories', href: '/categories', icon: 'category' },
      { label: 'User Accounts', href: '/users', icon: 'manage_accounts' },
    ],
  },
];

const employeeNavSections: NavSection[] = [
  {
    title: 'Workspace',
    items: [
      { label: 'Dashboard', href: '/dashboard', icon: 'space_dashboard' },
      { label: 'My Assets', href: '/assets', icon: 'inventory_2' },
      { label: 'Requests & Tickets', href: '/requests', icon: 'confirmation_number' },
    ],
  },
];

export function Sidebar({ isOpen = false, onClose }: SidebarProps) {
  const pathname = usePathname();
  const [user, setUser] = useState<UserProfile | null>(() => {
    return typeof window !== 'undefined' ? authService.getCurrentSessionUser() : null;
  });

  useEffect(() => {
    const sessionUser = authService.getCurrentSessionUser();
    if (sessionUser) {
      setUser(sessionUser);
    } else {
      authService.getCurrentUser().then(setUser).catch(() => {});
    }
  }, []);

  const isEmployee = user?.role?.toUpperCase() === 'EMPLOYEE';
  const activeSections = isEmployee ? employeeNavSections : navSections;

  return (
    <>
      {isOpen && (
        <div
          onClick={onClose}
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(15, 23, 42, 0.45)',
            backdropFilter: 'blur(6px)',
            WebkitBackdropFilter: 'blur(6px)',
            zIndex: 40,
          }}
        />
      )}

      <aside
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          bottom: 0,
          width: 'var(--sidebar-width)',
          background: 'rgba(255, 255, 255, 0.96)',
          backdropFilter: 'blur(20px)',
          WebkitBackdropFilter: 'blur(20px)',
          borderRight: '1px solid var(--border-glass)',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          zIndex: 50,
          transition: 'transform 0.25s cubic-bezier(0.16, 1, 0.3, 1)',
          boxShadow: '1px 0 20px rgba(15, 23, 42, 0.03)',
        }}
        className={isOpen ? 'sidebar-open' : 'sidebar-default'}
      >
        <div style={{ display: 'flex', flexDirection: 'column', flex: 1, overflowY: 'auto' }}>
          {/* Logo Brand Header */}
          <div
            style={{
              height: 'var(--header-height)',
              padding: '0 1.5rem',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              borderBottom: '1px solid var(--border-subtle)',
              background: 'linear-gradient(180deg, rgba(255, 255, 255, 0.9) 0%, rgba(248, 250, 252, 0.5) 100%)',
            }}
          >
            <Link href="/dashboard" style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <img
                src="/logos/logo.png"
                alt="ZEIT26 Logo"
                style={{
                  height: '38px',
                  width: 'auto',
                  objectFit: 'contain',
                  filter: 'drop-shadow(0 2px 6px rgba(16, 185, 129, 0.4))',
                  flexShrink: 0,
                }}
              />
              <div style={{ display: 'flex', flexDirection: 'column' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <span
                    style={{
                      fontFamily: 'var(--font-headline)',
                      fontSize: '1.25rem',
                      fontWeight: 800,
                      color: 'var(--text-primary)',
                      letterSpacing: '-0.025em',
                      lineHeight: 1.1,
                    }}
                  >
                    ZEIT<span style={{ color: 'var(--primary)' }}>26</span>
                  </span>
                  <span
                    style={{
                      fontSize: '9.5px',
                      fontWeight: 700,
                      padding: '1px 5px',
                      borderRadius: '4px',
                      background: '#ecfdf5',
                      color: '#059669',
                      border: '1px solid #a7f3d0',
                      letterSpacing: '0.04em',
                    }}
                  >
                    PRO
                  </span>
                </div>
                <span
                  style={{
                    fontSize: '10.5px',
                    fontWeight: 600,
                    letterSpacing: '0.04em',
                    color: 'var(--text-muted)',
                    textTransform: 'uppercase',
                  }}
                >
                  Asset Management
                </span>
              </div>
            </Link>

            {onClose && (
              <button
                onClick={onClose}
                className="btn btn-ghost btn-sm"
                style={{ display: 'none', padding: '0.25rem' }}
                id="sidebar-close-btn"
                aria-label="Close Sidebar"
              >
                <Icon name="close" size={20} />
              </button>
            )}
          </div>

          {/* Navigation Sections */}
          <div style={{ padding: '1.4rem 0.85rem', display: 'flex', flexDirection: 'column', gap: '1.6rem' }}>
            {activeSections.map((section) => (
              <div key={section.title}>
                <div
                  style={{
                    padding: '0 0.75rem 0.55rem',
                    fontSize: '11px',
                    fontWeight: 700,
                    letterSpacing: '0.07em',
                    textTransform: 'uppercase',
                    color: 'var(--text-outline)',
                    fontFamily: 'var(--font-headline)',
                  }}
                >
                  {section.title}
                </div>
                <nav style={{ display: 'flex', flexDirection: 'column', gap: '0.3rem' }}>
                  {section.items.map((item) => {
                    const isActive = pathname === item.href || (item.href !== '/dashboard' && pathname.startsWith(item.href));
                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        onClick={onClose}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          padding: '0.65rem 0.85rem',
                          borderRadius: '10px',
                          fontFamily: 'var(--font-headline)',
                          fontSize: '13.5px',
                          fontWeight: isActive ? 700 : 500,
                          color: isActive ? '#047857' : 'var(--text-secondary)',
                          background: isActive
                            ? 'linear-gradient(90deg, #ecfdf5 0%, rgba(236, 253, 245, 0.4) 100%)'
                            : 'transparent',
                          border: isActive ? '1px solid rgba(16, 185, 129, 0.25)' : '1px solid transparent',
                          transition: 'all 0.18s cubic-bezier(0.16, 1, 0.3, 1)',
                        }}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                          <Icon
                            name={item.icon}
                            size={20}
                            color={isActive ? 'var(--primary)' : 'var(--text-outline)'}
                          />
                          <span>{item.label}</span>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                          {item.badge && !isActive && (
                            <span
                              style={{
                                fontSize: '10px',
                                fontWeight: 700,
                                padding: '1px 6px',
                                borderRadius: '9999px',
                                background: '#f1f5f9',
                                color: 'var(--text-muted)',
                              }}
                            >
                              {item.badge}
                            </span>
                          )}
                          {isActive && (
                            <span
                              style={{
                                width: '6px',
                                height: '16px',
                                borderRadius: '9999px',
                                background: 'var(--primary)',
                                boxShadow: '0 0 8px rgba(16, 185, 129, 0.5)',
                              }}
                            />
                          )}
                        </div>
                      </Link>
                    );
                  })}
                </nav>
              </div>
            ))}
          </div>


        </div>

        {/* Footer Status & User Profile Panel */}
        <div
          style={{
            padding: '1rem 1.15rem',
            borderTop: '1px solid var(--border-subtle)',
            background: 'rgba(248, 250, 252, 0.8)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          {user ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', width: '100%' }}>
              <div
                style={{
                  width: '34px',
                  height: '34px',
                  borderRadius: '9px',
                  background: 'var(--primary-gradient)',
                  color: '#ffffff',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontWeight: 700,
                  fontSize: '13px',
                  fontFamily: 'var(--font-headline)',
                  boxShadow: '0 2px 6px rgba(16, 185, 129, 0.3)',
                  flexShrink: 0,
                }}
              >
                {user.firstName ? user.firstName.charAt(0).toUpperCase() : 'A'}
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div
                  style={{
                    fontSize: '12.5px',
                    fontWeight: 700,
                    color: 'var(--text-primary)',
                    whiteSpace: 'nowrap',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                  }}
                >
                  {user.firstName ? `${user.firstName} ${user.lastName || ''}`.trim() : user.email.split('@')[0]}
                </div>
                <div style={{ fontSize: '11px', color: 'var(--primary)', fontWeight: 600 }}>
                  {user.role || 'Administrator'}
                </div>
              </div>
              <button
                onClick={() => authService.logout()}
                className="btn btn-ghost btn-sm"
                style={{ padding: '4px', color: 'var(--text-muted)' }}
                title="Sign Out"
                aria-label="Sign Out"
              >
                <Icon name="logout" size={18} />
              </button>
            </div>
          ) : (
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <span style={{ width: '7px', height: '7px', borderRadius: '50%', background: '#10b981' }} />
                <span style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-primary)' }}>HQ Production Node</span>
              </div>
              <span style={{ fontSize: '10.5px', fontFamily: 'var(--font-mono)', color: 'var(--text-muted)' }}>v2.4</span>
            </div>
          )}
        </div>
      </aside>
    </>
  );
}

export default Sidebar;
