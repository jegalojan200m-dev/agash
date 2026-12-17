'use client';

import React from 'react';

export type BadgeVariant =
  | 'AVAILABLE'
  | 'ASSIGNED'
  | 'UNDER_REPAIR'
  | 'DAMAGED'
  | 'LOST'
  | 'RETIRED'
  | 'NEW'
  | 'GOOD'
  | 'FAIR'
  | 'ACTIVE'
  | 'INACTIVE'
  | 'RETURNED'
  | 'info'
  | 'warning'
  | 'danger'
  | 'muted';

export interface BadgeProps {
  children: React.ReactNode;
  variant?: BadgeVariant | string;
  showDot?: boolean;
  size?: 'sm' | 'md' | 'lg';
  autoWidth?: boolean;
  icon?: React.ReactNode;
  title?: string;
  className?: string;
  style?: React.CSSProperties;
}

export function Badge({
  children,
  variant = 'info',
  showDot = true,
  size = 'md',
  autoWidth = false,
  icon,
  title,
  className = '',
  style,
}: BadgeProps) {
  const normalizedVariant = variant.toLowerCase().replace(/_/g, '-');
  const sizeClass = size !== 'md' ? `badge-${size}` : '';
  const autoClass = autoWidth ? 'badge-auto' : '';
  const badgeClass = `badge badge-${normalizedVariant} ${sizeClass} ${autoClass} ${className}`.trim();

  return (
    <span className={badgeClass} title={title} style={style}>
      {showDot && !icon && <span className="badge-dot" />}
      {icon && <span style={{ display: 'inline-flex', alignItems: 'center' }}>{icon}</span>}
      <span>{children}</span>
    </span>
  );
}

export default Badge;
