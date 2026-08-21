'use client';

import React, { useState } from 'react';
import { EnrichedProduct } from '../types';
import {
  X,
  ShieldCheck,
  Tag,
  Layers,
  Award,
  AlertTriangle,
  Save,
  CheckCircle,
  Box,
  FileText,
  Code
} from 'lucide-react';
import { DigitalTwinViewer3D } from './DigitalTwinViewer3D';

interface ProductDetailModalProps {
  product: EnrichedProduct | null;
  onClose: () => void;
  onUpdate: (id: string, updates: Partial<EnrichedProduct>) => Promise<void>;
}

type ModalTab = 'specs' | 'digital_twin' | 'provenance' | 'json';

export const ProductDetailModal: React.FC<ProductDetailModalProps> = ({
  product,
  onClose,
  onUpdate,
}) => {
  if (!product) return null;

  const [activeTab, setActiveTab] = useState<ModalTab>('specs');
  const [title, setTitle] = useState(product.title);
  const [brand, setBrand] = useState(product.brand);
  const [commerceReady, setCommerceReady] = useState(product.commerce_ready);
  const [isSaving, setIsSaving] = useState(false);

  const handleSave = async () => {
    setIsSaving(true);
    try {
      await onUpdate(product.id, {
        title,
        brand,
        commerce_ready: commerceReady,
      });
      onClose();
    } catch (err: any) {
      alert(err.message || 'Save failed');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div
        className="modal-content"
        style={{ maxWidth: '840px', width: '92%' }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span className="badge badge-primary">{product.sku}</span>
            <span style={{ fontSize: '15px', fontWeight: '600', color: '#ffffff' }}>
              Golden Master Record
            </span>
          </div>
          <button onClick={onClose} className="btn btn-ghost btn-sm" style={{ padding: '4px' }}>
            <X size={18} />
          </button>
        </div>

        {/* Modal Sub-Tabs */}
        <div
          style={{
            display: 'flex',
            gap: '6px',
            padding: '8px 16px',
            background: 'rgba(15, 23, 42, 0.6)',
            borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
          }}
        >
          <button
            onClick={() => setActiveTab('specs')}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              padding: '6px 12px',
              borderRadius: '6px',
              border: activeTab === 'specs' ? '1px solid #38bdf8' : '1px solid transparent',
              background: activeTab === 'specs' ? 'rgba(56,189,248,0.15)' : 'transparent',
              color: activeTab === 'specs' ? '#38bdf8' : '#94a3b8',
              fontSize: '12px',
              fontWeight: 500,
              cursor: 'pointer',
            }}
          >
            <Layers size={13} />
            <span>Attributes & Specs</span>
          </button>

          <button
            onClick={() => setActiveTab('digital_twin')}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              padding: '6px 12px',
              borderRadius: '6px',
              border: activeTab === 'digital_twin' ? '1px solid #a855f7' : '1px solid transparent',
              background: activeTab === 'digital_twin' ? 'rgba(168,85,247,0.15)' : 'transparent',
              color: activeTab === 'digital_twin' ? '#c084fc' : '#94a3b8',
              fontSize: '12px',
              fontWeight: 500,
              cursor: 'pointer',
            }}
          >
            <Box size={13} />
            <span>3D CAD Digital Twin</span>
          </button>

          <button
            onClick={() => setActiveTab('provenance')}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              padding: '6px 12px',
              borderRadius: '6px',
              border: activeTab === 'provenance' ? '1px solid #10b981' : '1px solid transparent',
              background: activeTab === 'provenance' ? 'rgba(16,185,129,0.15)' : 'transparent',
              color: activeTab === 'provenance' ? '#10b981' : '#94a3b8',
              fontSize: '12px',
              fontWeight: 500,
              cursor: 'pointer',
            }}
          >
            <FileText size={13} />
            <span>AI Provenance Traces</span>
          </button>

          <button
            onClick={() => setActiveTab('json')}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              padding: '6px 12px',
              borderRadius: '6px',
              border: activeTab === 'json' ? '1px solid #f59e0b' : '1px solid transparent',
              background: activeTab === 'json' ? 'rgba(245,158,11,0.15)' : 'transparent',
              color: activeTab === 'json' ? '#f59e0b' : '#94a3b8',
              fontSize: '12px',
              fontWeight: 500,
              cursor: 'pointer',
            }}
          >
            <Code size={13} />
            <span>JSON Spec</span>
          </button>
        </div>

        <div className="modal-body" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {/* Main Info Header (Always visible) */}
          <div className="grid-2">
            <div>
              <label className="label">Product Title</label>
              <input
                type="text"
                className="input"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />
            </div>
            <div>
              <label className="label">Brand / Manufacturer</label>
              <input
                type="text"
                className="input"
                value={brand}
                onChange={(e) => setBrand(e.target.value)}
              />
            </div>
          </div>

          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            <span className="badge badge-indigo">UNSPSC: {product.taxonomy.unspsc_code || 'N/A'}</span>
            <span className="badge badge-primary">{product.taxonomy.primary_category}</span>
            <span className="badge badge-success">Quality Health: {Math.round(product.health_score * 100)}%</span>
            <span className={`badge ${commerceReady ? 'badge-success' : 'badge-warning'}`}>
              {commerceReady ? 'Commerce Ready' : 'Pending Review'}
            </span>
          </div>

          {/* TAB 1: Specs */}
          {activeTab === 'specs' && (
            <>
              {/* Normalized Specifications */}
              <div>
                <div style={{ fontSize: '13px', fontWeight: '600', color: '#ffffff', marginBottom: '8px' }}>
                  Engineering Specifications ({Object.keys(product.attributes).length})
                </div>
                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
                    gap: '8px',
                    maxHeight: '180px',
                    overflowY: 'auto',
                    padding: '4px',
                  }}
                >
                  {Object.entries(product.attributes).map(([key, attr]) => (
                    <div
                      key={key}
                      style={{
                        padding: '8px 10px',
                        background: 'var(--bg-surface)',
                        border: '1px solid var(--border-subtle)',
                        borderRadius: 'var(--radius-sm)',
                        fontSize: '12px',
                      }}
                    >
                      <div style={{ color: 'var(--text-dim)', fontSize: '11px' }}>{key}</div>
                      <div style={{ fontWeight: '500', color: 'var(--text-main)' }}>
                        {attr.normalized_value || String(attr.value)} {attr.unit || ''}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Bullet Points */}
              {product.bullet_points && product.bullet_points.length > 0 && (
                <div>
                  <div style={{ fontSize: '13px', fontWeight: '600', color: '#ffffff', marginBottom: '4px' }}>
                    Syndication Bullet Points
                  </div>
                  <ul style={{ paddingLeft: '18px', fontSize: '12px', color: 'var(--text-muted)', lineHeight: '1.5' }}>
                    {product.bullet_points.map((pt, i) => (
                      <li key={i}>{pt}</li>
                    ))}
                  </ul>
                </div>
              )}
            </>
          )}

          {/* TAB 2: 3D CAD Digital Twin */}
          {activeTab === 'digital_twin' && (
            <div>
              <DigitalTwinViewer3D productTitle={product.title} sku={product.sku} />
            </div>
          )}

          {/* TAB 3: Provenance */}
          {activeTab === 'provenance' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', maxHeight: '300px', overflowY: 'auto' }}>
              {Object.entries(product.attributes).map(([key, attr], idx) => (
                <div
                  key={idx}
                  style={{
                    background: 'var(--bg-surface)',
                    border: '1px solid var(--border-subtle)',
                    borderRadius: '8px',
                    padding: '10px 12px',
                    fontSize: '12px',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                    <strong style={{ color: '#38bdf8' }}>{key}</strong>
                    <span style={{ color: '#10b981', fontWeight: 600 }}>
                      {Math.round(attr.confidence * 100)}% Confidence
                    </span>
                  </div>
                  <div style={{ color: '#e2e8f0', marginBottom: '4px' }}>
                    Extracted Value: <strong>{attr.normalized_value || String(attr.value)} {attr.unit || ''}</strong>
                  </div>
                  {attr.provenance_snippet && (
                    <div style={{ fontSize: '11px', color: '#94a3b8', fontStyle: 'italic', background: 'rgba(0,0,0,0.3)', padding: '4px 8px', borderRadius: '4px' }}>
                      Snippet: &quot;{attr.provenance_snippet}&quot;
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}

          {/* TAB 4: JSON Spec */}
          {activeTab === 'json' && (
            <div
              style={{
                background: '#080d14',
                border: '1px solid rgba(255, 255, 255, 0.08)',
                borderRadius: '8px',
                padding: '12px',
                maxHeight: '300px',
                overflowY: 'auto',
                fontSize: '11px',
                fontFamily: 'monospace',
                color: '#38bdf8',
              }}
            >
              <pre style={{ margin: 0 }}>{JSON.stringify(product, null, 2)}</pre>
            </div>
          )}

          {/* Validation Issues if any */}
          {product.validation_issues && product.validation_issues.length > 0 && (
            <div>
              <div style={{ fontSize: '13px', fontWeight: '600', color: 'var(--warning)', marginBottom: '4px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                <AlertTriangle size={14} />
                <span>Validation Flags ({product.validation_issues.length})</span>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                {product.validation_issues.map((issue, idx) => (
                  <div
                    key={idx}
                    style={{
                      padding: '6px 10px',
                      background: 'var(--bg-surface)',
                      border: '1px solid rgba(245,158,11,0.2)',
                      borderRadius: 'var(--radius-sm)',
                      fontSize: '11px',
                      color: 'var(--text-muted)',
                    }}
                  >
                    <strong>{issue.field}:</strong> {issue.message}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="modal-footer">
          <label
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              marginRight: 'auto',
              fontSize: '12px',
              color: 'var(--text-main)',
              cursor: 'pointer',
            }}
          >
            <input
              type="checkbox"
              checked={commerceReady}
              onChange={(e) => setCommerceReady(e.target.checked)}
            />
            <span>Approve for Commerce Syndication</span>
          </label>

          <button onClick={onClose} className="btn btn-secondary btn-sm">
            Cancel
          </button>
          <button
            onClick={handleSave}
            disabled={isSaving}
            className="btn btn-primary btn-sm"
          >
            <Save size={13} />
            <span>{isSaving ? 'Saving...' : 'Save Golden Record'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
