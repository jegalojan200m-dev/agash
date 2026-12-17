'use client';

import React from 'react';

export type IconName =
  | 'dashboard'
  | 'space_dashboard'
  | 'inventory'
  | 'inventory_2'
  | 'sync'
  | 'sync_alt'
  | 'returns'
  | 'assignment_return'
  | 'employees'
  | 'badge'
  | 'person'
  | 'assignment_ind'
  | 'how_to_reg'
  | 'categories'
  | 'category'
  | 'users'
  | 'manage_accounts'
  | 'roles'
  | 'admin_panel_settings'
  | 'shield_person'
  | 'search'
  | 'search_off'
  | 'notifications'
  | 'location_on'
  | 'add'
  | 'add_circle'
  | 'edit'
  | 'delete'
  | 'history'
  | 'check'
  | 'check_circle'
  | 'verified'
  | 'close'
  | 'logout'
  | 'expand_more'
  | 'chevron_right'
  | 'arrow_forward'
  | 'laptop'
  | 'laptop_mac'
  | 'smartphone'
  | 'desktop_windows'
  | 'keyboard'
  | 'warehouse'
  | 'build'
  | 'build_circle'
  | 'trending_up'
  | 'qr_code_scanner'
  | 'filter_alt_off'
  | 'api'
  | 'error'
  | 'mail'
  | 'lock'
  | 'verified_user'
  | 'visibility'
  | 'visibility_off'
  | 'menu'
  | 'tag'
  | 'devices'
  | 'dns'
  | 'history_toggle_off';

export interface IconProps {
  name: IconName | string;
  size?: number | string;
  className?: string;
  color?: string;
  style?: React.CSSProperties;
}

export function Icon({ name, size = 20, className = '', color = 'currentColor', style = {} }: IconProps) {
  const pixelSize = typeof size === 'number' ? `${size}px` : size;
  const normalized = name.toLowerCase().replace(/-/g, '_').trim();

  const svgProps = {
    width: pixelSize,
    height: pixelSize,
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: color,
    strokeWidth: 2,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    className,
    style: { display: 'inline-block', verticalAlign: 'middle', flexShrink: 0, ...style },
  };

  switch (normalized) {
    case 'dashboard':
    case 'space_dashboard':
      return (
        <svg {...svgProps}>
          <rect x="3" y="3" width="7" height="9" rx="1.5" />
          <rect x="14" y="3" width="7" height="5" rx="1.5" />
          <rect x="14" y="12" width="7" height="9" rx="1.5" />
          <rect x="3" y="16" width="7" height="5" rx="1.5" />
        </svg>
      );

    case 'inventory':
    case 'inventory_2':
      return (
        <svg {...svgProps}>
          <path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z" />
          <path d="m3.3 7 8.7 5 8.7-5" />
          <path d="M12 22V12" />
        </svg>
      );

    case 'sync':
      return (
        <svg {...svgProps}>
          <path d="M21.5 2v6h-6M21.34 15.57a10 10 0 1 1-.57-8.38l5.67-1.19" />
        </svg>
      );

    case 'sync_alt':
      return (
        <svg {...svgProps}>
          <path d="M21 17H7l4-4" />
          <path d="M3 7h14l-4 4" />
        </svg>
      );

    case 'returns':
    case 'assignment_return':
      return (
        <svg {...svgProps}>
          <polyline points="9 14 4 9 9 4" />
          <path d="M20 20v-7a4 4 0 0 0-4-4H4" />
        </svg>
      );

    case 'employees':
    case 'badge':
      return (
        <svg {...svgProps}>
          <rect x="3" y="4" width="18" height="16" rx="2" />
          <circle cx="9" cy="10" r="2" />
          <path d="M15 8h2M15 12h2M7 16h10" />
        </svg>
      );

    case 'person':
    case 'assignment_ind':
    case 'how_to_reg':
      return (
        <svg {...svgProps}>
          <path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" />
          <circle cx="12" cy="7" r="4" />
        </svg>
      );

    case 'categories':
    case 'category':
      return (
        <svg {...svgProps}>
          <polygon points="12 2 2 7 12 12 22 7 12 2" />
          <polyline points="2 17 12 22 22 17" />
          <polyline points="2 12 12 17 22 12" />
        </svg>
      );

    case 'users':
    case 'manage_accounts':
      return (
        <svg {...svgProps}>
          <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
          <circle cx="9" cy="7" r="4" />
          <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
          <path d="M16 3.13a4 4 0 0 1 0 7.75" />
        </svg>
      );

    case 'roles':
    case 'admin_panel_settings':
    case 'shield_person':
    case 'verified_user':
      return (
        <svg {...svgProps}>
          <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
          <path d="m9 12 2 2 4-4" />
        </svg>
      );

    case 'search':
      return (
        <svg {...svgProps}>
          <circle cx="11" cy="11" r="8" />
          <line x1="21" y1="21" x2="16.65" y2="16.65" />
        </svg>
      );

    case 'search_off':
      return (
        <svg {...svgProps}>
          <circle cx="11" cy="11" r="8" />
          <line x1="21" y1="21" x2="16.65" y2="16.65" />
          <line x1="4.93" y1="4.93" x2="19.07" y2="19.07" />
        </svg>
      );

    case 'notifications':
      return (
        <svg {...svgProps}>
          <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
          <path d="M13.73 21a2 2 0 0 1-3.46 0" />
        </svg>
      );

    case 'location_on':
      return (
        <svg {...svgProps}>
          <path d="M12 2a8 8 0 0 0-8 8c0 5.25 8 12 8 12s8-6.75 8-12a8 8 0 0 0-8-8z" />
          <circle cx="12" cy="10" r="3" />
        </svg>
      );

    case 'add':
    case 'add_circle':
      return (
        <svg {...svgProps}>
          <circle cx="12" cy="12" r="10" />
          <line x1="12" y1="8" x2="12" y2="16" />
          <line x1="8" y1="12" x2="16" y2="12" />
        </svg>
      );

    case 'edit':
      return (
        <svg {...svgProps}>
          <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
          <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
        </svg>
      );

    case 'delete':
      return (
        <svg {...svgProps}>
          <polyline points="3 6 5 6 21 6" />
          <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
        </svg>
      );

    case 'history':
    case 'history_toggle_off':
      return (
        <svg {...svgProps}>
          <circle cx="12" cy="12" r="10" />
          <polyline points="12 6 12 12 16 14" />
        </svg>
      );

    case 'check':
    case 'check_circle':
    case 'verified':
      return (
        <svg {...svgProps}>
          <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
          <polyline points="22 4 12 14.01 9 11.01" />
        </svg>
      );

    case 'close':
      return (
        <svg {...svgProps}>
          <line x1="18" y1="6" x2="6" y2="18" />
          <line x1="6" y1="6" x2="18" y2="18" />
        </svg>
      );

    case 'logout':
      return (
        <svg {...svgProps}>
          <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
          <polyline points="16 17 21 12 16 7" />
          <line x1="21" y1="12" x2="9" y2="12" />
        </svg>
      );

    case 'expand_more':
      return (
        <svg {...svgProps}>
          <polyline points="6 9 12 15 18 9" />
        </svg>
      );

    case 'chevron_right':
      return (
        <svg {...svgProps}>
          <polyline points="9 18 15 12 9 6" />
        </svg>
      );

    case 'arrow_forward':
      return (
        <svg {...svgProps}>
          <line x1="5" y1="12" x2="19" y2="12" />
          <polyline points="12 5 19 12 12 19" />
        </svg>
      );

    case 'laptop':
    case 'laptop_mac':
      return (
        <svg {...svgProps}>
          <rect x="3" y="4" width="18" height="12" rx="2" />
          <line x1="2" y1="20" x2="22" y2="20" />
        </svg>
      );

    case 'smartphone':
      return (
        <svg {...svgProps}>
          <rect x="5" y="2" width="14" height="20" rx="2" />
          <line x1="12" y1="18" x2="12.01" y2="18" />
        </svg>
      );

    case 'desktop_windows':
      return (
        <svg {...svgProps}>
          <rect x="2" y="3" width="20" height="14" rx="2" />
          <line x1="8" y1="21" x2="16" y2="21" />
          <line x1="12" y1="17" x2="12" y2="21" />
        </svg>
      );

    case 'keyboard':
      return (
        <svg {...svgProps}>
          <rect x="2" y="4" width="20" height="16" rx="2" />
          <line x1="6" y1="8" x2="6" y2="8" />
          <line x1="10" y1="8" x2="10" y2="8" />
          <line x1="14" y1="8" x2="14" y2="8" />
          <line x1="18" y1="8" x2="18" y2="8" />
          <line x1="6" y1="12" x2="6" y2="12" />
          <line x1="18" y1="12" x2="18" y2="12" />
          <line x1="10" y1="16" x2="14" y2="16" />
        </svg>
      );

    case 'warehouse':
      return (
        <svg {...svgProps}>
          <path d="M3 21h18V9l-9-6-9 6v12z" />
          <path d="M9 21v-7a3 3 0 0 1 6 0v7" />
        </svg>
      );

    case 'build':
    case 'build_circle':
      return (
        <svg {...svgProps}>
          <circle cx="12" cy="12" r="10" />
          <path d="m14.7 9.3-1.4 1.4M9.3 14.7l1.4-1.4M16.5 7.5a3 3 0 0 0-4.24 0L7.5 12.26a1.5 1.5 0 0 0 0 2.12l2.12 2.12a1.5 1.5 0 0 0 2.12 0l4.76-4.76a3 3 0 0 0 0-4.24z" />
        </svg>
      );

    case 'trending_up':
      return (
        <svg {...svgProps}>
          <polyline points="23 6 13.5 15.5 8.5 10.5 1 18" />
          <polyline points="17 6 23 6 23 12" />
        </svg>
      );

    case 'qr_code_scanner':
      return (
        <svg {...svgProps}>
          <path d="M4 7V4h3M20 7V4h-3M4 17v3h3M20 17v3h-3" />
          <line x1="4" y1="12" x2="20" y2="12" />
        </svg>
      );

    case 'filter_alt_off':
      return (
        <svg {...svgProps}>
          <polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3" />
        </svg>
      );

    case 'api':
      return (
        <svg {...svgProps}>
          <polyline points="16 18 22 12 16 6" />
          <polyline points="8 6 2 12 8 18" />
        </svg>
      );

    case 'error':
      return (
        <svg {...svgProps}>
          <circle cx="12" cy="12" r="10" />
          <line x1="12" y1="8" x2="12" y2="12" />
          <line x1="12" y1="16" x2="12.01" y2="16" />
        </svg>
      );

    case 'mail':
      return (
        <svg {...svgProps}>
          <rect x="3" y="5" width="18" height="14" rx="2" />
          <polyline points="3 7 12 13 21 7" />
        </svg>
      );

    case 'lock':
      return (
        <svg {...svgProps}>
          <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
          <path d="M7 11V7a5 5 0 0 1 10 0v4" />
        </svg>
      );

    case 'visibility':
      return (
        <svg {...svgProps}>
          <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
          <circle cx="12" cy="12" r="3" />
        </svg>
      );

    case 'visibility_off':
      return (
        <svg {...svgProps}>
          <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24" />
          <line x1="1" y1="1" x2="23" y2="23" />
        </svg>
      );

    case 'menu':
      return (
        <svg {...svgProps}>
          <line x1="3" y1="12" x2="21" y2="12" />
          <line x1="3" y1="6" x2="21" y2="6" />
          <line x1="3" y1="18" x2="21" y2="18" />
        </svg>
      );

    case 'tag':
      return (
        <svg {...svgProps}>
          <line x1="4" y1="9" x2="20" y2="9" />
          <line x1="4" y1="15" x2="20" y2="15" />
          <line x1="10" y1="3" x2="8" y2="21" />
          <line x1="16" y1="3" x2="14" y2="21" />
        </svg>
      );

    case 'dns':
      return (
        <svg {...svgProps}>
          <rect x="2" y="2" width="20" height="8" rx="2" />
          <rect x="2" y="14" width="20" height="8" rx="2" />
          <line x1="6" y1="6" x2="6.01" y2="6" />
          <line x1="6" y1="18" x2="6.01" y2="18" />
        </svg>
      );

    default:
      return (
        <svg {...svgProps}>
          <rect x="2" y="3" width="20" height="14" rx="2" />
          <line x1="8" y1="21" x2="16" y2="21" />
          <line x1="12" y1="17" x2="12" y2="21" />
        </svg>
      );
  }
}

export default Icon;
