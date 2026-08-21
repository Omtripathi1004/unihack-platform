'use client';

import React from 'react';
import { CatalogMetrics, EnrichedProduct, AnomalyFlag } from '../../types';
import {
  CheckCircle,
  AlertTriangle,
  TrendingUp,
  Award,
  Layers,
  Sparkles,
  ArrowRight,
  ShieldCheck,
  Zap,
} from 'lucide-react';

interface OverviewViewProps {
  metrics: CatalogMetrics | null;
  products: EnrichedProduct[];
  anomalies: AnomalyFlag[];
  onNavigate: (tab: any) => void;
  onFixAnomaly: (productId: string, anomalyType: string) => void;
}

export const OverviewView: React.FC<OverviewViewProps> = ({
  metrics,
  products,
  anomalies,
  onNavigate,
  onFixAnomaly,
}) => {
  const readyPct = metrics && metrics.total_products > 0
    ? Math.round((metrics.commerce_ready_count / metrics.total_products) * 100)
    : 0;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      {/* Top Banner Alert / Status */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '14px 20px',
          background: 'var(--bg-card)',
          border: '1px solid var(--border-card)',
          borderRadius: 'var(--radius-md)',
          gap: '16px',
          flexWrap: 'wrap',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div
            style={{
              padding: '8px',
              borderRadius: 'var(--radius-sm)',
              background: 'var(--primary-subtle)',
              color: 'var(--primary)',
            }}
          >
            <ShieldCheck size={20} />
          </div>
          <div>
            <div style={{ fontSize: '14px', fontWeight: '600', color: '#ffffff' }}>
              Enterprise Digital Shelf Governance
            </div>
            <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
              Master Catalog Spec Normalization & Automated B2B Syndication Pipeline
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', gap: '10px' }}>
          <button
            onClick={() => onNavigate('prediction')}
            className="btn btn-primary btn-sm"
          >
            <Sparkles size={14} />
            <span>LightGBM Predictor</span>
          </button>
          <button
            onClick={() => onNavigate('studio')}
            className="btn btn-secondary btn-sm"
          >
            <span>AI Studio Ingestion</span>
          </button>
          <button
            onClick={() => onNavigate('harmonizer')}
            className="btn btn-secondary btn-sm"
          >
            <Zap size={14} />
            <span>B2B Cross-Reference</span>
          </button>
        </div>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid-4">
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <div>
              <div className="card-subtitle" style={{ margin: 0 }}>Total Catalog SKUs</div>
              <div style={{ fontSize: '28px', fontWeight: '700', color: '#ffffff', marginTop: '4px' }}>
                {metrics?.total_products || products.length}
              </div>
            </div>
            <div className="badge badge-primary">Master Data</div>
          </div>
          <div style={{ marginTop: '12px', fontSize: '12px', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '6px' }}>
            <Layers size={13} color="var(--primary)" />
            <span>Active multi-vendor inventory</span>
          </div>
        </div>

        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <div>
              <div className="card-subtitle" style={{ margin: 0 }}>Commerce Readiness</div>
              <div style={{ fontSize: '28px', fontWeight: '700', color: 'var(--success)', marginTop: '4px' }}>
                {readyPct}%
              </div>
            </div>
            <div className="badge badge-success">
              {metrics?.commerce_ready_count || 0} / {metrics?.total_products || 0}
            </div>
          </div>
          <div style={{ marginTop: '12px', fontSize: '12px', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '6px' }}>
            <CheckCircle size={13} color="var(--success)" />
            <span>Syndication-approved records</span>
          </div>
        </div>

        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <div>
              <div className="card-subtitle" style={{ margin: 0 }}>Avg Completeness</div>
              <div style={{ fontSize: '28px', fontWeight: '700', color: '#ffffff', marginTop: '4px' }}>
                {metrics?.avg_completeness ? `${Math.round(metrics.avg_completeness * 100)}%` : '92%'}
              </div>
            </div>
            <div className="badge badge-indigo">Spec Quality</div>
          </div>
          <div style={{ marginTop: '12px', fontSize: '12px', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '6px' }}>
            <Award size={13} color="var(--indigo)" />
            <span>Attribute depth & UNSPSC</span>
          </div>
        </div>

        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <div>
              <div className="card-subtitle" style={{ margin: 0 }}>Accuracy Score</div>
              <div style={{ fontSize: '28px', fontWeight: '700', color: '#ffffff', marginTop: '4px' }}>
                {metrics?.avg_accuracy ? `${Math.round(metrics.avg_accuracy * 100)}%` : '95%'}
              </div>
            </div>
            <div className="badge badge-primary">Validation</div>
          </div>
          <div style={{ marginTop: '12px', fontSize: '12px', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '6px' }}>
            <TrendingUp size={13} color="var(--primary)" />
            <span>Physical tolerance verifications</span>
          </div>
        </div>
      </div>

      {/* Two Column Layout: Categories & Anomalies */}
      <div className="grid-2">
        {/* Category Breakdown */}
        <div className="card">
          <div className="card-title">
            <Layers size={16} color="var(--primary)" />
            <span>Taxonomy & UNSPSC Distribution</span>
          </div>
          <div className="card-subtitle">
            Catalog distribution across standardized industrial category segments
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginTop: '8px' }}>
            {metrics?.category_breakdown && Object.keys(metrics.category_breakdown).length > 0 ? (
              Object.entries(metrics.category_breakdown).map(([cat, count]) => {
                const total = metrics.total_products || 1;
                const pct = Math.round((count / total) * 100);
                return (
                  <div key={cat}>
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        fontSize: '12px',
                        marginBottom: '4px',
                      }}
                    >
                      <span style={{ fontWeight: '500', color: 'var(--text-main)' }}>{cat}</span>
                      <span style={{ color: 'var(--text-dim)' }}>
                        {count} SKUs ({pct}%)
                      </span>
                    </div>
                    <div
                      style={{
                        height: '6px',
                        background: 'rgba(255, 255, 255, 0.06)',
                        borderRadius: '3px',
                        overflow: 'hidden',
                      }}
                    >
                      <div
                        style={{
                          height: '100%',
                          width: `${pct}%`,
                          background: 'var(--primary)',
                          borderRadius: '3px',
                        }}
                      />
                    </div>
                  </div>
                );
              })
            ) : (
              <div style={{ fontSize: '12px', color: 'var(--text-dim)', padding: '16px 0' }}>
                Loading category taxonomy statistics...
              </div>
            )}
          </div>
        </div>

        {/* Quality Anomalies & Quick Fixes */}
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div className="card-title" style={{ margin: 0 }}>
              <AlertTriangle size={16} color="var(--warning)" />
              <span>Catalog Quality Audit ({anomalies.length})</span>
            </div>
            <button
              onClick={() => onNavigate('catalog')}
              className="btn btn-ghost btn-sm"
              style={{ fontSize: '11px' }}
            >
              <span>View Catalog</span>
              <ArrowRight size={12} />
            </button>
          </div>
          <div className="card-subtitle" style={{ marginTop: '4px' }}>
            Automated boundary checks and physics consistency flags
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', maxHeight: '280px', overflowY: 'auto' }}>
            {anomalies.length > 0 ? (
              anomalies.map((anom, idx) => (
                <div
                  key={idx}
                  style={{
                    padding: '10px 12px',
                    background: 'var(--bg-surface)',
                    border: '1px solid var(--border-subtle)',
                    borderRadius: 'var(--radius-sm)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '12px',
                  }}
                >
                  <div style={{ minWidth: 0, flex: 1 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '2px' }}>
                      <span className="badge badge-warning" style={{ fontSize: '10px' }}>
                        {anom.anomaly_type}
                      </span>
                      <span style={{ fontSize: '12px', fontWeight: '600', color: 'var(--text-main)' }}>
                        {anom.sku}
                      </span>
                    </div>
                    <div
                      style={{
                        fontSize: '11px',
                        color: 'var(--text-dim)',
                        whiteSpace: 'nowrap',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                      }}
                    >
                      {anom.ai_recommendation}
                    </div>
                  </div>

                  <button
                    onClick={() => onFixAnomaly(anom.product_id, anom.anomaly_type)}
                    className="btn btn-secondary btn-sm"
                    style={{ fontSize: '11px', padding: '4px 8px' }}
                  >
                    <Sparkles size={12} color="var(--primary)" />
                    <span>Auto-Fix</span>
                  </button>
                </div>
              ))
            ) : (
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  padding: '24px',
                  justifyContent: 'center',
                  color: 'var(--success)',
                  fontSize: '13px',
                }}
              >
                <CheckCircle size={16} />
                <span>Zero critical catalog anomalies detected.</span>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
