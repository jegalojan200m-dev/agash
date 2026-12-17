'use client';

import React, { useState, useId } from 'react';
import { Icon } from '../Icon';

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  helperText?: string;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  iconName?: string;
  prefix?: string;
  showPasswordToggle?: boolean;
}

export function Input({
  label,
  error,
  helperText,
  leftIcon,
  rightIcon,
  iconName,
  prefix,
  id,
  type = 'text',
  disabled,
  required,
  showPasswordToggle = false,
  className = '',
  style,
  ...props
}: InputProps) {
  const generatedId = useId();
  const inputId = id || (label ? label.toLowerCase().replace(/\s+/g, '-') : `input-${generatedId}`);
  const errorId = error ? `${inputId}-error` : undefined;
  const helperId = helperText ? `${inputId}-helper` : undefined;

  const [passwordVisible, setPasswordVisible] = useState(false);
  const isPassword = type === 'password';
  const effectiveType = isPassword && passwordVisible ? 'text' : type;

  const effectiveRightIcon = isPassword && showPasswordToggle ? (
    <button
      type="button"
      onClick={() => setPasswordVisible((v) => !v)}
      style={{
        background: 'none',
        border: 'none',
        padding: '2px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        cursor: disabled ? 'not-allowed' : 'pointer',
        color: 'var(--text-outline)',
        transition: 'color 0.15s ease',
      }}
      aria-label={passwordVisible ? 'Hide password' : 'Show password'}
      title={passwordVisible ? 'Hide password' : 'Show password'}
      tabIndex={-1}
    >
      <Icon name={passwordVisible ? 'visibility_off' : 'visibility'} size={18} color="var(--text-muted)" />
    </button>
  ) : (
    rightIcon
  );

  return (
    <div className="form-group" style={{ marginBottom: '1.15rem', opacity: disabled ? 0.75 : 1 }}>
      {label && (
        <label
          htmlFor={inputId}
          className={`form-label ${required ? 'required' : ''}`}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '0.45rem',
            fontSize: '12.5px',
            fontWeight: 600,
            color: disabled ? 'var(--text-muted)' : 'var(--text-secondary)',
            marginBottom: '0.4rem',
            cursor: disabled ? 'not-allowed' : 'default',
          }}
        >
          {iconName && <Icon name={iconName} size={15} color={disabled ? 'var(--text-muted)' : 'var(--primary)'} />}
          <span>{label}</span>
        </label>
      )}
      <div style={{ position: 'relative', display: 'flex', alignItems: 'center', gap: prefix ? '0.5rem' : 0 }}>
        {prefix && (
          <span
            style={{
              padding: '0.55rem 0.75rem',
              background: '#ecfdf5',
              color: '#047857',
              border: '1px solid #a7f3d0',
              borderRadius: '10px',
              fontSize: '11.5px',
              fontWeight: 700,
              letterSpacing: '0.04em',
              whiteSpace: 'nowrap',
              boxShadow: '0 1px 2px rgba(16, 185, 129, 0.08)',
              userSelect: 'none',
            }}
          >
            {prefix}
          </span>
        )}
        <div style={{ position: 'relative', width: '100%', display: 'flex', alignItems: 'center' }}>
          {leftIcon && (
            <span
              style={{
                position: 'absolute',
                left: '0.85rem',
                display: 'flex',
                alignItems: 'center',
                color: 'var(--text-muted)',
                pointerEvents: 'none',
                zIndex: 1,
              }}
            >
              {leftIcon}
            </span>
          )}
          <input
            id={inputId}
            type={effectiveType}
            disabled={disabled}
            required={required}
            aria-invalid={!!error}
            aria-describedby={[errorId, helperId].filter(Boolean).join(' ') || undefined}
            className={`input-field ${error ? 'border-danger' : ''} ${className}`}
            style={{
              paddingLeft: leftIcon ? '2.4rem' : '0.9rem',
              paddingRight: effectiveRightIcon ? '2.4rem' : '0.9rem',
              paddingTop: '0.65rem',
              paddingBottom: '0.65rem',
              borderRadius: '12px',
              borderColor: error ? 'var(--danger)' : undefined,
              boxShadow: 'inset 0 1px 2px rgba(15, 23, 42, 0.04)',
              fontSize: '13.5px',
              backgroundColor: disabled ? '#f8fafc' : undefined,
              cursor: disabled ? 'not-allowed' : 'text',
              ...style,
            }}
            {...props}
          />
          {effectiveRightIcon && (
            <span
              style={{
                position: 'absolute',
                right: '0.85rem',
                display: 'flex',
                alignItems: 'center',
                color: 'var(--text-muted)',
              }}
            >
              {effectiveRightIcon}
            </span>
          )}
        </div>
      </div>
      {error && (
        <p
          id={errorId}
          className="form-error"
          role="alert"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.35rem',
            fontSize: '11.5px',
            color: 'var(--danger)',
            marginTop: '0.35rem',
            fontWeight: 500,
          }}
        >
          <Icon name="error" size={14} color="var(--danger)" />
          <span>{error}</span>
        </p>
      )}
      {!error && helperText && (
        <p id={helperId} style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.3rem' }}>
          {helperText}
        </p>
      )}
    </div>
  );
}

export default Input;
