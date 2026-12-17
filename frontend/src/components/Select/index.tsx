'use client';

import React from 'react';
import { Icon } from '../Icon';

export interface SelectOption {
  value: string | number;
  label: string;
}

export interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  error?: string;
  options: SelectOption[];
  placeholder?: string;
  iconName?: string;
}

export function Select({
  label,
  error,
  options,
  placeholder,
  iconName,
  id,
  required,
  className = '',
  style,
  ...props
}: SelectProps) {
  const selectId = id || (label ? label.toLowerCase().replace(/\s+/g, '-') : undefined);

  return (
    <div className="form-group" style={{ marginBottom: '1.15rem' }}>
      {label && (
        <label
          htmlFor={selectId}
          className={`form-label ${required ? 'required' : ''}`}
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
          {iconName && <Icon name={iconName} size={15} color="var(--primary)" />}
          <span>{label}</span>
        </label>
      )}
      <div style={{ position: 'relative', width: '100%' }}>
        <select
          id={selectId}
          required={required}
          className={`select-field ${className}`}
          style={{
            borderRadius: '12px',
            borderColor: error ? 'var(--danger)' : undefined,
            paddingTop: '0.65rem',
            paddingBottom: '0.65rem',
            fontSize: '13.5px',
            boxShadow: 'inset 0 1px 2px rgba(15, 23, 42, 0.04)',
            ...style,
          }}
          {...props}
        >
          {placeholder && (
            <option value="" disabled>
              {placeholder}
            </option>
          )}
          {options.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
      </div>
      {error && (
        <p
          className="form-error"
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
    </div>
  );
}

export default Select;

