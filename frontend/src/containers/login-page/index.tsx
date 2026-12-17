'use client';

import React, { useState } from 'react';
import { useLoginPage } from './hooks/useLoginPage';
import { Button } from '../../components/Button';
import { Icon } from '../../components/Icon';

export function LoginPageContainer() {
  const { email, password, isLoading, error, setEmail, setPassword, handleLogin } = useLoginPage();
  const [showPassword, setShowPassword] = useState(false);
  const [demoNotice, setDemoNotice] = useState<string | null>(null);

  const handleFillDemo = (demoEmail: string, demoPass: string, roleName: string) => {
    setEmail(demoEmail);
    setPassword(demoPass);
    setDemoNotice(`Loaded ${roleName} credentials`);
    setTimeout(() => setDemoNotice(null), 3500);
  };

  return (
    <div
      style={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'linear-gradient(135deg, #f8fafc 0%, #eff6ff 50%, #f0fdf4 100%)',
        position: 'relative',
        overflow: 'hidden',
        padding: '2rem 1.5rem',
      }}
    >
      {/* Ambient background decoration */}
      <div
        style={{
          position: 'absolute',
          top: '-15%',
          left: '-10%',
          width: '500px',
          height: '500px',
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(16, 185, 129, 0.12) 0%, transparent 70%)',
          pointerEvents: 'none',
        }}
      />
      <div
        style={{
          position: 'absolute',
          bottom: '-15%',
          right: '-10%',
          width: '550px',
          height: '550px',
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(37, 99, 235, 0.1) 0%, transparent 70%)',
          pointerEvents: 'none',
        }}
      />

      <div
        style={{
          width: '100%',
          maxWidth: '460px',
          position: 'relative',
          zIndex: 10,
        }}
      >
        <div
          style={{
            background: 'rgba(255, 255, 255, 0.94)',
            backdropFilter: 'blur(20px)',
            WebkitBackdropFilter: 'blur(20px)',
            border: '1px solid rgba(226, 232, 240, 0.9)',
            borderRadius: '20px',
            padding: '2.5rem 2.25rem',
            boxShadow: '0 20px 40px -15px rgba(15, 23, 42, 0.12), 0 0 0 1px rgba(255, 255, 255, 0.6) inset',
          }}
        >
          {/* Logo Brand Header */}
          <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
            <div style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', marginBottom: '1rem' }}>
              <img
                src="/logos/logo.png"
                alt="ZEIT26 Logo"
                style={{
                  height: '84px',
                  width: 'auto',
                  objectFit: 'contain',
                  filter: 'drop-shadow(0 8px 20px rgba(16, 185, 129, 0.4))',
                }}
              />
            </div>
            <h1
              className="font-headline"
              style={{
                fontSize: '28px',
                fontWeight: 800,
                color: 'var(--text-primary)',
                letterSpacing: '-0.025em',
                lineHeight: 1.2,
                margin: 0,
              }}
            >
              ZEIT<span style={{ color: 'var(--primary)' }}>26</span>
            </h1>
            <p style={{ fontSize: '13.5px', color: 'var(--text-muted)', marginTop: '0.4rem', fontWeight: 500 }}>
              Enterprise IT Hardware &amp; Asset Lifecycle Portal
            </p>
          </div>

          {/* Feedback & Error alerts */}
          {error && (
            <div
              style={{
                padding: '0.75rem 1rem',
                borderRadius: '10px',
                background: 'var(--error-bg)',
                border: '1px solid var(--error-border)',
                color: 'var(--error)',
                marginBottom: '1.25rem',
                fontSize: '12.5px',
                display: 'flex',
                alignItems: 'center',
                gap: '0.625rem',
                animation: 'fadeIn 0.2s ease',
              }}
            >
              <Icon name="error" size={18} color="var(--error)" />
              <span style={{ fontWeight: 500 }}>{error}</span>
            </div>
          )}

          {demoNotice && (
            <div
              style={{
                padding: '0.65rem 1rem',
                borderRadius: '10px',
                background: 'var(--success-bg)',
                border: '1px solid var(--success-border)',
                color: 'var(--success)',
                marginBottom: '1.25rem',
                fontSize: '12.5px',
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem',
                animation: 'fadeIn 0.2s ease',
              }}
            >
              <Icon name="check_circle" size={18} color="var(--success)" />
              <span style={{ fontWeight: 600 }}>{demoNotice}</span>
            </div>
          )}

          <form onSubmit={handleLogin}>
            <div className="form-group">
              <label htmlFor="login-email" className="form-label required">
                Corporate Email
              </label>
              <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                <span
                  style={{
                    position: 'absolute',
                    left: '12px',
                    display: 'flex',
                    alignItems: 'center',
                    pointerEvents: 'none',
                  }}
                >
                  <Icon name="mail" size={18} color="var(--text-outline)" />
                </span>
                <input
                  id="login-email"
                  type="email"
                  required
                  placeholder="admin@assetflow.local"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="input-field"
                  style={{ paddingLeft: '40px' }}
                />
              </div>
            </div>

            <div className="form-group" style={{ marginTop: '1rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <label htmlFor="login-password" className="form-label required">
                  Password
                </label>
                <span style={{ fontSize: '11.5px', color: 'var(--primary)', fontWeight: 600, cursor: 'pointer' }}>
                  Forgot password?
                </span>
              </div>
              <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                <span
                  style={{
                    position: 'absolute',
                    left: '12px',
                    display: 'flex',
                    alignItems: 'center',
                    pointerEvents: 'none',
                  }}
                >
                  <Icon name="lock" size={18} color="var(--text-outline)" />
                </span>
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  placeholder="••••••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="input-field"
                  style={{ paddingLeft: '40px', paddingRight: '40px' }}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  style={{
                    position: 'absolute',
                    right: '10px',
                    background: 'none',
                    border: 'none',
                    cursor: 'pointer',
                    color: 'var(--text-outline)',
                    display: 'flex',
                    alignItems: 'center',
                    padding: '4px',
                  }}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  <Icon name={showPassword ? 'visibility_off' : 'visibility'} size={18} />
                </button>
              </div>
            </div>

            <div style={{ marginTop: '1.75rem' }}>
              <Button
                type="submit"
                variant="primary"
                size="lg"
                isLoading={isLoading}
                style={{ width: '100%', fontSize: '14.5px', fontWeight: 700 }}
              >
                Sign In to Console
              </Button>
            </div>
          </form>

          {/* Quick Demo Credentials Switcher */}
          <div
            style={{
              marginTop: '2rem',
              paddingTop: '1.5rem',
              borderTop: '1px solid var(--border-subtle)',
            }}
          >
            <div
              style={{
                fontSize: '11px',
                fontWeight: 700,
                letterSpacing: '0.06em',
                textTransform: 'uppercase',
                color: 'var(--text-outline)',
                marginBottom: '0.85rem',
                textAlign: 'center',
              }}
            >
              Instant Demo Access
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
              <button
                type="button"
                onClick={() => handleFillDemo('admin@gmail.com', 'Admin@123', 'Administrator')}
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'flex-start',
                  padding: '0.75rem 0.85rem',
                  borderRadius: '10px',
                  border: '1px solid var(--border-default)',
                  background: '#ffffff',
                  cursor: 'pointer',
                  textAlign: 'left',
                  transition: 'all 0.15s ease',
                  boxShadow: 'var(--shadow-xs)',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.borderColor = 'var(--primary)';
                  e.currentTarget.style.background = '#f0fdf4';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.borderColor = 'var(--border-default)';
                  e.currentTarget.style.background = '#ffffff';
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', marginBottom: '0.2rem' }}>
                  <Icon name="shield_person" size={16} color="var(--primary)" />
                  <span style={{ fontSize: '12px', fontWeight: 700, color: 'var(--text-primary)' }}>Admin</span>
                </div>
                <span style={{ fontSize: '10.5px', color: 'var(--text-muted)' }}>Full System Control</span>
              </button>

              <button
                type="button"
                onClick={() => handleFillDemo('manager@gmail.com', 'Manager@123', 'Asset Manager')}
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'flex-start',
                  padding: '0.75rem 0.85rem',
                  borderRadius: '10px',
                  border: '1px solid var(--border-default)',
                  background: '#ffffff',
                  cursor: 'pointer',
                  textAlign: 'left',
                  transition: 'all 0.15s ease',
                  boxShadow: 'var(--shadow-xs)',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.borderColor = 'var(--tertiary)';
                  e.currentTarget.style.background = '#eff6ff';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.borderColor = 'var(--border-default)';
                  e.currentTarget.style.background = '#ffffff';
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', marginBottom: '0.2rem' }}>
                  <Icon name="assignment_ind" size={16} color="var(--tertiary)" />
                  <span style={{ fontSize: '12px', fontWeight: 700, color: 'var(--text-primary)' }}>Manager</span>
                </div>
                <span style={{ fontSize: '10.5px', color: 'var(--text-muted)' }}>Fleet &amp; Logistics</span>
              </button>
            </div>
          </div>

          {/* Security trust badge */}
          <div
            style={{
              marginTop: '1.5rem',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '0.85rem',
              fontSize: '11px',
              color: 'var(--text-outline)',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
              <Icon name="verified_user" size={14} color="var(--primary)" />
              <span>SOC2 Type II</span>
            </div>
            <span>•</span>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
              <Icon name="lock" size={14} color="var(--primary)" />
              <span>256-Bit TLS</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default LoginPageContainer;
