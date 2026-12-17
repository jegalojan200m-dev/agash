'use client';

import React, { useEffect, useState } from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';

export interface CategoryItem {
  categoryId: string;
  categoryName: string;
  count: number;
}

export interface CategoryDonutChartProps {
  categories: CategoryItem[];
  totalAssets: number;
}

const DISTINCT_PALETTE = [
  '#2563eb', // Royal Blue
  '#f59e0b', // Amber / Gold
  '#10b981', // Emerald Green
  '#8b5cf6', // Violet
  '#ec4899', // Pink
  '#06b6d4', // Cyan
  '#f97316', // Vivid Orange
  '#14b8a6', // Teal
  '#6366f1', // Indigo
  '#84cc16', // Lime Green
  '#d946ef', // Fuchsia
  '#0284c7', // Sky Blue
  '#e11d48', // Crimson Rose
  '#a855f7', // Lavender Purple
  '#eab308', // Sun Yellow
  '#059669', // Deep Forest
  '#4f46e5', // Iris
  '#c026d3', // Magenta
  '#0891b2', // Deep Cyan
  '#d97706', // Burnt Orange
  '#7c3aed', // Deep Violet
  '#65a30d', // Olive Lime
  '#db2777', // Hot Pink
  '#2dd4bf', // Turquoise Mint
  '#64748b', // Slate
];

function getCategoryColor(index: number): string {
  if (index < DISTINCT_PALETTE.length) {
    return DISTINCT_PALETTE[index];
  }
  const hue = (index * 137.508) % 360;
  return `hsl(${Math.round(hue)}, 75%, 50%)`;
}

export function CategoryDonutChart({ categories, totalAssets }: CategoryDonutChartProps) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const data = categories.map((cat, idx) => {
    const percent = totalAssets > 0 ? Math.round((cat.count / totalAssets) * 100) : 0;
    return {
      name: cat.categoryName,
      value: cat.count,
      percentage: percent,
      color: getCategoryColor(idx),
    };
  });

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
      <div style={{ marginBottom: '0.75rem' }}>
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
          Equipment by Category
        </h3>
        <p style={{ fontSize: '12.5px', color: 'var(--text-secondary)', marginTop: '0.2rem' }}>
          Hardware estate distribution by equipment class
        </p>
      </div>

      {/* Chart and Grid Layout */}
      <div
        style={{
          display: 'flex',
          flexDirection: 'row',
          flexWrap: 'wrap',
          gap: '1.25rem',
          alignItems: 'center',
          marginTop: '0.75rem',
          flex: 1,
        }}
      >
        {/* Donut Chart Canvas */}
        <div style={{ width: '200px', height: '200px', flexShrink: 0, margin: '0 auto', position: 'relative' }}>
          {mounted && data.length > 0 ? (
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={data}
                  cx="50%"
                  cy="50%"
                  innerRadius={48}
                  outerRadius={80}
                  paddingAngle={3}
                  dataKey="value"
                >
                  {data.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} stroke="none" />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'rgba(255, 255, 255, 0.96)',
                    border: '1px solid rgba(226, 232, 240, 0.9)',
                    borderRadius: '12px',
                    boxShadow: '0 12px 30px rgba(15, 23, 42, 0.12)',
                    fontSize: '12px',
                    fontWeight: 600,
                  }}
                  formatter={(value: any, name: any) => [`${value} units`, name]}
                />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div
              style={{
                height: '100%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: 'var(--text-muted)',
                fontSize: '12px',
              }}
            >
              {mounted ? 'No category data recorded' : 'Loading chart...'}
            </div>
          )}
        </div>

        {/* Category Breakdown list */}
        <div
          style={{
            flex: 1,
            minWidth: '220px',
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))',
            gap: '0.55rem',
            maxHeight: '260px',
            overflowY: 'auto',
          }}
        >
          {data.map((item, index) => (
            <div
              key={index}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '0.4rem 0.6rem',
                borderRadius: '8px',
                background: 'rgba(248, 250, 252, 0.6)',
                border: '1px solid rgba(226, 232, 240, 0.6)',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', overflow: 'hidden' }}>
                <div
                  style={{
                    width: '10px',
                    height: '10px',
                    borderRadius: '50%',
                    backgroundColor: item.color,
                    boxShadow: `0 0 5px ${item.color}80`,
                    flexShrink: 0,
                  }}
                />
                <span
                  style={{
                    fontSize: '12.5px',
                    fontWeight: 600,
                    color: 'var(--text-secondary)',
                    whiteSpace: 'nowrap',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                  }}
                  title={item.name}
                >
                  {item.name}
                </span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexShrink: 0 }}>
                <span style={{ fontSize: '12.5px', fontWeight: 700, color: 'var(--text-primary)' }}>
                  {item.value} {item.value === 1 ? 'unit' : 'units'}
                </span>
                <span
                  style={{
                    fontSize: '10.5px',
                    fontWeight: 700,
                    color: item.color,
                    background: `${item.color}18`,
                    padding: '1px 5px',
                    borderRadius: '5px',
                  }}
                >
                  {item.percentage}%
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default CategoryDonutChart;
