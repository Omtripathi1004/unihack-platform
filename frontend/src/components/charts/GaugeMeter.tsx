'use client';

import React from 'react';

interface GaugeMeterProps {
  value: number; // 0 to 100
  title: string;
  subtitle?: string;
  size?: number;
  color?: string;
  unit?: string;
}

export const GaugeMeter: React.FC<GaugeMeterProps> = ({
  value,
  title,
  subtitle,
  size = 140,
  color,
  unit = '%',
}) => {
  const normalizedValue = Math.min(Math.max(value, 0), 100);
  const strokeWidth = 10;
  const radius = (size - strokeWidth) / 2;
  const circumference = radius * 2 * Math.PI;
  const strokeDashoffset = circumference - (normalizedValue / 100) * circumference;

  let autoColor = color;
  if (!autoColor) {
    if (normalizedValue >= 80) autoColor = 'var(--success)';
    else if (normalizedValue >= 50) autoColor = 'var(--primary)';
    else autoColor = 'var(--warning)';
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center' }}>
      <div style={{ position: 'relative', width: size, height: size }}>
        <svg width={size} height={size} style={{ transform: 'rotate(-90deg)' }}>
          {/* Background Circle */}
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            stroke="rgba(255, 255, 255, 0.08)"
            strokeWidth={strokeWidth}
            fill="transparent"
          />
          {/* Foreground Progress Circle */}
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            stroke={autoColor}
            strokeWidth={strokeWidth}
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            strokeLinecap="round"
            fill="transparent"
            style={{ transition: 'stroke-dashoffset 0.6s ease-in-out' }}
          />
        </svg>

        {/* Center Value */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <span style={{ fontSize: '22px', fontWeight: '700', color: '#ffffff', lineHeight: 1 }}>
            {Math.round(normalizedValue)}{unit}
          </span>
        </div>
      </div>

      <div style={{ marginTop: '8px', fontSize: '12px', fontWeight: '600', color: 'var(--text-main)' }}>
        {title}
      </div>
      {subtitle && (
        <div style={{ fontSize: '11px', color: 'var(--text-dim)', marginTop: '2px' }}>
          {subtitle}
        </div>
      )}
    </div>
  );
};
