'use client';

import React, { useState, useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { Sidebar } from '../Sidebar';
import { Header } from '../Header';
import { authService } from '../../services/auth/auth.service';

export interface AppShellProps {
  title?: string;
  description?: string;
  actions?: React.ReactNode;
  children: React.ReactNode;
  requireAuth?: boolean;
}

export function AppShell({
  title,
  description,
  actions,
  children,
  requireAuth = true,
}: AppShellProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [isCheckingAuth, setIsCheckingAuth] = useState(requireAuth);
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (requireAuth) {
      if (!authService.isAuthenticated()) {
        router.push('/login');
      } else {
        const user = authService.getCurrentSessionUser();
        const isEmployee = user?.role?.toUpperCase() === 'EMPLOYEE';
        const employeeAllowedPaths = ['/dashboard', '/assets', '/requests'];
        const isAllowed = employeeAllowedPaths.some((p) => pathname === p || pathname.startsWith(p + '/'));

        if (isEmployee && !isAllowed) {
          router.replace('/dashboard');
          return;
        }
        setIsCheckingAuth(false);
      }
    }
  }, [requireAuth, router, pathname]);

  if (requireAuth && isCheckingAuth) {
    return (
      <div
        style={{
          minHeight: '100vh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: 'var(--bg-primary)',
          color: 'var(--text-secondary)',
          flexDirection: 'column',
          gap: '1rem',
        }}
      >
        <svg
          className="animate-spin"
          width="32"
          height="32"
          viewBox="0 0 24 24"
          fill="none"
          stroke="var(--primary)"
          strokeWidth="2.5"
        >
          <path d="M21 12a9 9 0 1 1-6.219-8.56" />
        </svg>
        <span style={{ fontSize: '0.9rem', fontWeight: 500 }}>Authenticating session...</span>
      </div>
    );
  }

  return (
    <div className="app-container">
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <div className="main-content" style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
        <Header
          title={title}
          description={description}
          actions={actions}
          onMenuToggle={() => setSidebarOpen((prev) => !prev)}
        />
        <main className="page-body" style={{ flex: '1 0 auto' }}>
          {(title || actions) && (
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                flexWrap: 'wrap',
                gap: '1rem',
                marginBottom: '1.75rem',
              }}
            >
              <div>
                {title && (
                  <h1
                    className="font-headline"
                    style={{
                      fontSize: '28px',
                      color: 'var(--text-primary)',
                      margin: 0,
                      fontWeight: 800,
                      letterSpacing: '-0.025em',
                    }}
                  >
                    {title}
                  </h1>
                )}
                {description && (
                  <p
                    style={{
                      fontSize: '13.5px',
                      color: 'var(--text-secondary)',
                      marginTop: '0.35rem',
                      maxWidth: '640px',
                    }}
                  >
                    {description}
                  </p>
                )}
              </div>
              {actions && (
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
                  {actions}
                </div>
              )}
            </div>
          )}
          {children}
        </main>
      </div>
    </div>
  );
}

export default AppShell;
