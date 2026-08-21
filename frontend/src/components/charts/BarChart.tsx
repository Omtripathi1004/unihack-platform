'use client';

import React from 'react';

interface BarDataPoint {
  label: string;
  value: number;
  secondaryValue?: number;
  color?: string;
  badge?: string;
}

interface BarChartProps {
  data: BarDataPoint[];
  maxValue?: number;
  unit?: string;
  height?: number;
  orientation?: 'horizontal' | 'vertical';
  title?: string;
}

export const BarChart: React.FC<BarChartProps> = ({
  data,
  maxValue,
  unit = '',
  height = 200,
  orientation = 'horizontal',
  title,
}) => {
  const max = maxValue || Math.max(...data.map((d) => d.value), 1);

  if (orientation === 'horizontal') {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', width: '100%' }}>
        {title && (
          <div style={{ fontSize: '12px', fontWeight: '600', color: 'var(--text-muted)', marginBottom: '4px' }}>
            {title}
          </div>
        )}
        {data.map((item, idx) => {
          const pct = Math.min(Math.max((item.value / max) * 100, 2), 100);
          const barColor = item.color || 'var(--primary)';

          return (
            <div key={idx} style={{ display: 'flex', flexDirection: 'column', gap: '3px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px' }}>
                <span style={{ color: 'var(--text-main)', fontWeight: '500', display: 'flex', alignItems: 'center', gap: '6px' }}>
                  {item.label}
                  {item.badge && (
                    <span className="badge badge-neutral" style={{ fontSize: '9px', padding: '1px 4px' }}>
                      {item.badge}
                    </span>
                  )}
                </span>
                <span style={{ color: 'var(--text-muted)', fontWeight: '600' }}>
                  {item.value}
                  {unit}
                </span>
              </div>
              <div
                style={{
                  height: '7px',
                  background: 'rgba(255, 255, 255, 0.06)',
                  borderRadius: '4px',
                  overflow: 'hidden',
                }}
              >
                <div
                  style={{
                    height: '100%',
                    width: `${pct}%`,
                    background: barColor,
                    borderRadius: '4px',
                    transition: 'width 0.4s cubic-bezier(0.4, 0, 0.2, 1)',
                  }}
                />
              </div>
            </div>
          );
        })}
      </div>
    );
  }

  // Vertical Bar Chart
  return (
    <div style={{ display: 'flex', flexDirection: 'column', width: '100%', gap: '8px' }}>
      {title && (
        <div style={{ fontSize: '12px', fontWeight: '600', color: 'var(--text-muted)' }}>
          {title}
        </div>
      )}
      <div
        style={{
          display: 'flex',
          alignItems: 'flex-end',
          justifyContent: 'space-around',
          height: `${height}px`,
          padding: '12px 6px 0',
          borderBottom: '1px solid var(--border-card)',
          gap: '8px',
        }}
      >
        {data.map((item, idx) => {
          const heightPct = Math.min(Math.max((item.value / max) * 100, 4), 100);
          const barColor = item.color || 'var(--primary)';

          return (
            <div
              key={idx}
              style={{
                flex: 1,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                height: '100%',
                justifyContent: 'flex-end',
                gap: '6px',
              }}
            >
              <span style={{ fontSize: '10px', color: 'var(--text-muted)', fontWeight: '600' }}>
                {item.value}{unit}
              </span>
              <div
                style={{
                  width: '100%',
                  maxWidth: '32px',
                  height: `${heightPct}%`,
                  background: barColor,
                  borderRadius: '4px 4px 0 0',
                  transition: 'height 0.4s cubic-bezier(0.4, 0, 0.2, 1)',
                }}
              />
              <span
                style={{
                  fontSize: '10px',
                  color: 'var(--text-dim)',
                  textAlign: 'center',
                  whiteSpace: 'nowrap',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  maxWidth: '48px',
                }}
                title={item.label}
              >
                {item.label}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
};
