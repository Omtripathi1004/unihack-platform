'use client';

import React from 'react';
import { FeatureImpact } from '../../types';
import { ArrowUpRight, ArrowDownRight } from 'lucide-react';

interface ShapWaterfallChartProps {
  impacts: FeatureImpact[];
  baseValue?: number;
  finalValue?: number;
  title?: string;
}

export const ShapWaterfallChart: React.FC<ShapWaterfallChartProps> = ({
  impacts,
  title = 'SHAP Decision Tree Impact Waterfall',
}) => {
  const maxImpact = Math.max(...impacts.map((i) => Math.abs(i.impact_value)), 0.1);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', width: '100%' }}>
      {title && (
        <div style={{ fontSize: '13px', fontWeight: '600', color: '#ffffff', display: 'flex', alignItems: 'center', gap: '6px' }}>
          <span>{title}</span>
          <span className="badge badge-primary" style={{ fontSize: '9px', padding: '1px 5px' }}>
            Decision Tree Attribution
          </span>
        </div>
      )}

      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
        {impacts.map((item, idx) => {
          const isPositive = item.impact_direction === 'POSITIVE';
          const absVal = Math.abs(item.impact_value);
          const barWidthPct = Math.min((absVal / maxImpact) * 100, 100);

          return (
            <div
              key={idx}
              style={{
                display: 'flex',
                flexDirection: 'column',
                gap: '4px',
                padding: '8px 10px',
                background: 'var(--bg-surface)',
                border: '1px solid var(--border-subtle)',
                borderRadius: 'var(--radius-sm)',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '11px' }}>
                <span style={{ display: 'flex', alignItems: 'center', gap: '6px', fontWeight: '600', color: 'var(--text-main)' }}>
                  {isPositive ? (
                    <ArrowUpRight size={14} color="var(--success)" />
                  ) : (
                    <ArrowDownRight size={14} color="var(--warning)" />
                  )}
                  {item.feature_name}
                </span>
                <span
                  style={{
                    fontWeight: '700',
                    color: isPositive ? 'var(--success)' : 'var(--warning)',
                  }}
                >
                  {isPositive ? '+' : '-'}
                  {absVal.toFixed(2)}
                </span>
              </div>

              {/* Centered Bidirectional Bar */}
              <div
                style={{
                  height: '6px',
                  background: 'rgba(255, 255, 255, 0.05)',
                  borderRadius: '3px',
                  position: 'relative',
                  overflow: 'hidden',
                }}
              >
                <div
                  style={{
                    height: '100%',
                    width: `${barWidthPct}%`,
                    background: isPositive
                      ? 'linear-gradient(90deg, #10b981 0%, #34d399 100%)'
                      : 'linear-gradient(90deg, #f59e0b 0%, #fbbf24 100%)',
                    borderRadius: '3px',
                    transition: 'width 0.5s ease',
                  }}
                />
              </div>

              <div style={{ fontSize: '11px', color: 'var(--text-dim)', lineHeight: '1.3' }}>
                {item.explanation}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
