'use client';

import React, { useEffect, useState, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { authService } from '../../services/auth/auth.service';
import { UserProfile } from '../../types/auth.types';
import { Icon } from '../Icon';

export interface HeaderProps {
  title?: string;
  description?: string;
  actions?: React.ReactNode;
  onMenuToggle?: () => void;
}

export function Header({ onMenuToggle }: HeaderProps) {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const router = useRouter();

  const userMenuRef = useRef<HTMLDivElement>(null);
  const notifRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const sessionUser = authService.getCurrentSessionUser();
    if (sessionUser) {
      setUser(sessionUser);
    } else {
      authService
        .getCurrentUser()
        .then((u) => setUser(u))
        .catch(() => {});
    }

    const handleClickOutside = (e: MouseEvent) => {
      if (userMenuRef.current && !userMenuRef.current.contains(e.target as Node)) {
        setShowUserMenu(false);
      }
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setShowNotifications(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleLogout = () => {
    authService.logout();
  };

  return (
    <header
      style={{
        height: 'var(--header-height)',
        borderBottom: '1px solid var(--border-glass)',
        background: 'rgba(255, 255, 255, 0.92)',
        backdropFilter: 'blur(20px)',
        WebkitBackdropFilter: 'blur(20px)',
        position: 'sticky',
        top: 0,
        zIndex: 30,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '0 2.5rem',
        gap: '1.5rem',
        boxShadow: '0 1px 12px rgba(15, 23, 42, 0.03)',
      }}
    >
      {/* Left controls / Mobile toggle */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
        {onMenuToggle && (
          <button
            onClick={onMenuToggle}
            className="btn btn-ghost btn-sm"
            style={{ display: 'none', padding: '0.5rem' }}
            id="mobile-menu-toggle"
            aria-label="Toggle Navigation Menu"
          >
            <Icon name="menu" size={20} />
          </button>
        )}
      </div>

      {/* Right Controls */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '1.15rem' }}>


        {/* Notifications Icon with popover */}
        <div ref={notifRef} style={{ position: 'relative' }}>
          <button
            onClick={() => setShowNotifications((prev) => !prev)}
            className="btn btn-ghost"
            style={{
              width: '40px',
              height: '40px',
              padding: 0,
              borderRadius: '10px',
              border: '1px solid var(--border-subtle)',
              background: '#ffffff',
              color: 'var(--text-secondary)',
              position: 'relative',
              boxShadow: 'var(--shadow-xs)',
            }}
            aria-label="Notifications"
          >
            <Icon name="notifications" size={20} color="var(--text-secondary)" />
            <span
              style={{
                position: 'absolute',
                top: '8px',
                right: '8px',
                width: '7px',
                height: '7px',
                borderRadius: '50%',
                background: '#ef4444',
                boxShadow: '0 0 0 2px #ffffff',
              }}
            />
          </button>

          {showNotifications && (
            <div
              style={{
                position: 'absolute',
                top: '50px',
                right: 0,
                width: '340px',
                background: '#ffffff',
                border: '1px solid var(--border-glass)',
                borderRadius: '16px',
                boxShadow: '0 20px 40px -10px rgba(15, 23, 42, 0.18)',
                padding: '1.15rem',
                zIndex: 100,
                animation: 'slideUp 0.18s cubic-bezier(0.16, 1, 0.3, 1)',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.85rem' }}>
                <span style={{ fontWeight: 800, fontSize: '13.5px', color: 'var(--text-primary)' }}>System Notifications</span>
                <span style={{ fontSize: '11px', color: 'var(--primary)', fontWeight: 700, cursor: 'pointer' }}>Mark all read</span>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
                <div style={{ padding: '0.75rem', background: '#f8fafc', borderRadius: '10px', border: '1px solid var(--border-subtle)' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '3px' }}>
                    <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#10b981' }} />
                    <span style={{ fontSize: '12px', fontWeight: 700, color: 'var(--text-primary)' }}>Asset Return Completed</span>
                  </div>
                  <div style={{ fontSize: '11.5px', color: 'var(--text-muted)' }}>MacBook Pro 16 (LAP-101) returned in Good condition.</div>
                  <div style={{ fontSize: '10px', color: 'var(--text-outline)', marginTop: '4px' }}>2 minutes ago</div>
                </div>
                <div style={{ padding: '0.75rem', background: '#f8fafc', borderRadius: '10px', border: '1px solid var(--border-subtle)' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '3px' }}>
                    <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#3b82f6' }} />
                    <span style={{ fontSize: '12px', fontWeight: 700, color: 'var(--text-primary)' }}>Custody Assignment</span>
                  </div>
                  <div style={{ fontSize: '11.5px', color: 'var(--text-muted)' }}>Dell UltraSharp 32 assigned to Engineering lead.</div>
                  <div style={{ fontSize: '10px', color: 'var(--text-outline)', marginTop: '4px' }}>14 minutes ago</div>
                </div>
              </div>
            </div>
          )}
        </div>

        <div style={{ width: '1px', height: '26px', background: 'var(--border-subtle)' }} />

        {/* User Pill / Profile with Dropdown */}
        {user ? (
          <div ref={userMenuRef} style={{ position: 'relative' }}>
            <div
              onClick={() => setShowUserMenu((prev) => !prev)}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.65rem',
                padding: '4px 10px 4px 6px',
                borderRadius: '12px',
                cursor: 'pointer',
                transition: 'all 0.2s ease',
                border: '1px solid var(--border-subtle)',
                background: '#ffffff',
                boxShadow: 'var(--shadow-xs)',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.borderColor = 'var(--primary)';
                e.currentTarget.style.boxShadow = '0 0 0 3px rgba(16, 185, 129, 0.2)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.borderColor = 'var(--border-subtle)';
                e.currentTarget.style.boxShadow = 'var(--shadow-xs)';
              }}
            >
              <div
                style={{
                  width: '34px',
                  height: '34px',
                  borderRadius: '10px',
                  background: 'var(--primary-gradient)',
                  color: '#ffffff',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontFamily: 'var(--font-headline)',
                  fontWeight: 800,
                  fontSize: '13px',
                  boxShadow: '0 2px 6px rgba(16, 185, 129, 0.3)',
                  flexShrink: 0,
                }}
              >
                {user.email ? user.email.charAt(0).toUpperCase() : 'A'}
              </div>
              <div style={{ display: 'flex', flexDirection: 'column' }}>
                <span style={{ fontSize: '13px', fontWeight: 700, color: 'var(--text-primary)', lineHeight: 1.2 }}>
                  {user.firstName ? `${user.firstName} ${user.lastName || ''}`.trim() : user.email.split('@')[0]}
                </span>
                <span style={{ color: 'var(--primary)', fontSize: '11px', fontWeight: 700 }}>
                  {user.role || 'Administrator'}
                </span>
              </div>
              <Icon name="expand_more" size={18} color="var(--text-outline)" />
            </div>

            {showUserMenu && (
              <div
                style={{
                  position: 'absolute',
                  top: '50px',
                  right: 0,
                  width: '240px',
                  background: '#ffffff',
                  border: '1px solid var(--border-glass)',
                  borderRadius: '14px',
                  boxShadow: '0 20px 40px -10px rgba(15, 23, 42, 0.2)',
                  padding: '0.6rem',
                  zIndex: 100,
                  animation: 'slideUp 0.18s cubic-bezier(0.16, 1, 0.3, 1)',
                }}
              >
                <div style={{ padding: '0.65rem 0.75rem', borderBottom: '1px solid var(--border-subtle)', marginBottom: '0.4rem' }}>
                  <div style={{ fontSize: '13px', fontWeight: 700, color: 'var(--text-primary)' }}>
                    {user.firstName || 'User Account'}
                  </div>
                  <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>{user.email}</div>
                </div>

                {user.role === 'ADMIN' && (
                  <>
                    <div
                      onClick={() => router.push('/users')}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.65rem',
                        padding: '0.6rem 0.75rem',
                        borderRadius: '8px',
                        fontSize: '12.5px',
                        color: 'var(--text-secondary)',
                        cursor: 'pointer',
                        transition: 'background 0.12s ease',
                      }}
                      onMouseEnter={(e) => (e.currentTarget.style.background = '#f8fafc')}
                      onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
                    >
                      <Icon name="manage_accounts" size={18} color="var(--primary)" />
                      <span>User Accounts</span>
                    </div>
                  </>
                )}

                <div style={{ height: '1px', background: 'var(--border-subtle)', margin: '0.35rem 0' }} />

                <button
                  onClick={handleLogout}
                  style={{
                    width: '100%',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.65rem',
                    padding: '0.6rem 0.75rem',
                    borderRadius: '8px',
                    fontSize: '12.5px',
                    color: 'var(--error)',
                    background: 'transparent',
                    border: 'none',
                    cursor: 'pointer',
                    textAlign: 'left',
                    transition: 'background 0.12s ease',
                  }}
                  onMouseEnter={(e) => (e.currentTarget.style.background = 'var(--error-bg)')}
                  onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
                >
                  <Icon name="logout" size={18} color="var(--error)" />
                  <span style={{ fontWeight: 700 }}>Sign Out</span>
                </button>
              </div>
            )}
          </div>
        ) : (
          <button className="btn btn-primary btn-sm" onClick={() => (window.location.href = '/login')}>
            Sign In
          </button>
        )}
      </div>
    </header>
  );
}

export default Header;
