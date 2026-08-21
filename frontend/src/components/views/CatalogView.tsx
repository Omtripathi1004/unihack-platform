'use client';

import React, { useState } from 'react';
import { EnrichedProduct, SimilarityResult, AnomalyFlag } from '../../types';
import { api } from '../../services/api';
import {
  Search,
  Filter,
  CheckCircle,
  AlertCircle,
  Eye,
  Trash2,
  Sparkles,
  GitMerge,
  Layers,
  ArrowRight,
  AlertTriangle,
} from 'lucide-react';

interface CatalogViewProps {
  products: EnrichedProduct[];
  anomalies: AnomalyFlag[];
  onSelectProduct: (prod: EnrichedProduct) => void;
  onUpdateProduct: (id: string, updates: Partial<EnrichedProduct>) => Promise<void>;
  onDeleteProduct: (id: string) => Promise<void>;
  onRefreshAll: () => Promise<void>;
}

export const CatalogView: React.FC<CatalogViewProps> = ({
  products,
  anomalies,
  onSelectProduct,
  onUpdateProduct,
  onDeleteProduct,
  onRefreshAll,
}) => {
  const [activeSubTab, setActiveSubTab] = useState<'inventory' | 'vector' | 'duplicates' | 'anomalies'>('inventory');

  // Inventory Filters
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedStatus, setSelectedStatus] = useState('all');

  // Semantic Vector Search
  const [vectorQuery, setVectorQuery] = useState('stainless steel pump for high pressure chemical flow');
  const [vectorResults, setVectorResults] = useState<any[]>([]);
  const [isSearchingVector, setIsSearchingVector] = useState(false);

  // Duplicates / Golden Record Merger
  const [duplicates, setDuplicates] = useState<SimilarityResult[]>([]);
  const [isLoadingDuplicates, setIsLoadingDuplicates] = useState(false);

  const categories = Array.from(new Set(products.map((p) => p.taxonomy.primary_category).filter(Boolean)));

  const filteredProducts = products.filter((p) => {
    const matchesSearch =
      searchTerm === '' ||
      p.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.sku.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.brand.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesCategory =
      selectedCategory === 'all' || p.taxonomy.primary_category === selectedCategory;

    const matchesStatus =
      selectedStatus === 'all' ||
      (selectedStatus === 'ready' && p.commerce_ready) ||
      (selectedStatus === 'pending' && !p.commerce_ready);

    return matchesSearch && matchesCategory && matchesStatus;
  });

  const handleVectorSearch = async () => {
    setIsSearchingVector(true);
    try {
      const res = await api.searchCatalog(vectorQuery);
      setVectorResults(res.results || []);
    } catch (err: any) {
      alert(err.message || 'Semantic search failed');
    } finally {
      setIsSearchingVector(false);
    }
  };

  const loadDuplicates = async () => {
    setIsLoadingDuplicates(true);
    try {
      const data = await api.getDuplicates();
      setDuplicates(data);
    } catch (err: any) {
      console.error(err);
    } finally {
      setIsLoadingDuplicates(false);
    }
  };

  const handleFixAnomaly = async (productId: string, anomalyType: string) => {
    try {
      await api.fixAnomaly(productId, anomalyType);
      await onRefreshAll();
    } catch (err: any) {
      alert(err.message || 'Auto-fix failed');
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
      {/* Sub Tabs */}
      <div style={{ display: 'flex', gap: '8px', borderBottom: '1px solid var(--border-card)', paddingBottom: '12px' }}>
        <button
          onClick={() => setActiveSubTab('inventory')}
          className={`btn ${activeSubTab === 'inventory' ? 'btn-primary' : 'btn-secondary'} btn-sm`}
        >
          <Layers size={14} />
          <span>Catalog Inventory ({filteredProducts.length})</span>
        </button>

        <button
          onClick={() => {
            setActiveSubTab('vector');
            if (vectorResults.length === 0) handleVectorSearch();
          }}
          className={`btn ${activeSubTab === 'vector' ? 'btn-primary' : 'btn-secondary'} btn-sm`}
        >
          <Sparkles size={14} />
          <span>Semantic Vector Search</span>
        </button>

        <button
          onClick={() => {
            setActiveSubTab('duplicates');
            if (duplicates.length === 0) loadDuplicates();
          }}
          className={`btn ${activeSubTab === 'duplicates' ? 'btn-primary' : 'btn-secondary'} btn-sm`}
        >
          <GitMerge size={14} />
          <span>Duplicate & Golden Record Merger</span>
        </button>

        <button
          onClick={() => setActiveSubTab('anomalies')}
          className={`btn ${activeSubTab === 'anomalies' ? 'btn-primary' : 'btn-secondary'} btn-sm`}
        >
          <AlertTriangle size={14} />
          <span>Anomalies & Auto-Fix ({anomalies.length})</span>
        </button>
      </div>

      {/* INVENTORY TABLE */}
      {activeSubTab === 'inventory' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          {/* Controls Bar */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '12px',
              flexWrap: 'wrap',
            }}
          >
            <div style={{ display: 'flex', gap: '10px', flex: 1, minWidth: '280px' }}>
              <div style={{ position: 'relative', width: '100%', maxWidth: '360px' }}>
                <Search
                  size={14}
                  style={{
                    position: 'absolute',
                    left: '12px',
                    top: '50%',
                    transform: 'translateY(-50%)',
                    color: 'var(--text-dim)',
                  }}
                />
                <input
                  type="text"
                  placeholder="Search by title, brand, or SKU..."
                  className="input"
                  style={{ paddingLeft: '34px' }}
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>

              <select
                className="select"
                style={{ width: '200px' }}
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
              >
                <option value="all">All Categories</option>
                {categories.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>

              <select
                className="select"
                style={{ width: '160px' }}
                value={selectedStatus}
                onChange={(e) => setSelectedStatus(e.target.value)}
              >
                <option value="all">All Statuses</option>
                <option value="ready">Commerce Ready</option>
                <option value="pending">Pending Review</option>
              </select>
            </div>

            <div className="badge badge-primary">{filteredProducts.length} Records Shown</div>
          </div>

          {/* Table */}
          <div className="table-wrapper">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Product Identification</th>
                  <th>Category & UNSPSC</th>
                  <th>Health Score</th>
                  <th>Status</th>
                  <th>Specs</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredProducts.length > 0 ? (
                  filteredProducts.map((prod) => (
                    <tr key={prod.id}>
                      <td style={{ maxWidth: '320px' }}>
                        <div style={{ fontWeight: '600', color: '#ffffff', lineHeight: '1.3' }}>
                          {prod.title}
                        </div>
                        <div style={{ display: 'flex', gap: '6px', marginTop: '4px' }}>
                          <span style={{ fontSize: '11px', color: 'var(--text-dim)', fontFamily: 'var(--font-mono)' }}>
                            {prod.sku}
                          </span>
                          <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>• {prod.brand}</span>
                        </div>
                      </td>

                      <td>
                        <div style={{ fontSize: '12px', color: 'var(--text-main)' }}>
                          {prod.taxonomy.primary_category}
                        </div>
                        <div style={{ fontSize: '11px', color: 'var(--text-dim)' }}>
                          UNSPSC: {prod.taxonomy.unspsc_code || 'N/A'}
                        </div>
                      </td>

                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                          <span
                            style={{
                              fontWeight: '600',
                              color: prod.health_score >= 0.85 ? 'var(--success)' : 'var(--warning)',
                            }}
                          >
                            {Math.round(prod.health_score * 100)}%
                          </span>
                          <div
                            style={{
                              width: '50px',
                              height: '5px',
                              background: 'rgba(255,255,255,0.06)',
                              borderRadius: '3px',
                              overflow: 'hidden',
                            }}
                          >
                            <div
                              style={{
                                width: `${Math.round(prod.health_score * 100)}%`,
                                height: '100%',
                                background: prod.health_score >= 0.85 ? 'var(--success)' : 'var(--warning)',
                              }}
                            />
                          </div>
                        </div>
                      </td>

                      <td>
                        <button
                          onClick={() => onUpdateProduct(prod.id, { commerce_ready: !prod.commerce_ready })}
                          style={{
                            background: 'transparent',
                            border: 'none',
                            cursor: 'pointer',
                            padding: 0,
                          }}
                        >
                          {prod.commerce_ready ? (
                            <span className="badge badge-success">Ready</span>
                          ) : (
                            <span className="badge badge-warning">Pending</span>
                          )}
                        </button>
                      </td>

                      <td>
                        <span className="badge badge-neutral">
                          {Object.keys(prod.attributes).length} Attrs
                        </span>
                      </td>

                      <td style={{ textAlign: 'right' }}>
                        <div style={{ display: 'flex', gap: '6px', justifyContent: 'flex-end' }}>
                          <button
                            onClick={() => onSelectProduct(prod)}
                            className="btn btn-secondary btn-sm"
                            title="Inspect Golden Record Details"
                          >
                            <Eye size={13} />
                            <span>Inspect</span>
                          </button>

                          <button
                            onClick={() => onDeleteProduct(prod.id)}
                            className="btn btn-danger btn-sm"
                            title="Delete Product"
                          >
                            <Trash2 size={13} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={6} style={{ textAlign: 'center', padding: '32px', color: 'var(--text-dim)' }}>
                      No matching products found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* SEMANTIC VECTOR SEARCH */}
      {activeSubTab === 'vector' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div className="card">
            <div className="card-title">
              <Sparkles size={16} color="var(--primary)" />
              <span>Natural Language Semantic Vector Search</span>
            </div>
            <div className="card-subtitle">
              Search by engineering intent, applications, material requirements, or physical tolerances
            </div>

            <div style={{ display: 'flex', gap: '10px' }}>
              <input
                type="text"
                className="input"
                placeholder="e.g. 3-phase high torque motor with thermal overload protection..."
                value={vectorQuery}
                onChange={(e) => setVectorQuery(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleVectorSearch()}
              />
              <button
                onClick={handleVectorSearch}
                disabled={isSearchingVector}
                className="btn btn-primary"
              >
                <Search size={14} />
                <span>{isSearchingVector ? 'Searching...' : 'Vector Search'}</span>
              </button>
            </div>
          </div>

          <div className="grid-3">
            {vectorResults.map((res: any, idx) => (
              <div key={idx} className="card">
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                  <span className="badge badge-primary">{res.sku || `ITEM-${idx + 1}`}</span>
                  <span className="badge badge-success">
                    {Math.round((res.similarity_score || 0.88) * 100)}% Match
                  </span>
                </div>
                <div style={{ fontSize: '13px', fontWeight: '600', color: '#ffffff', marginBottom: '6px' }}>
                  {res.title || res.product_title}
                </div>
                <p style={{ fontSize: '11px', color: 'var(--text-muted)', lineHeight: '1.4' }}>
                  {res.match_reason || res.description || 'High semantic match for engineering requirements.'}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* DUPLICATE MERGER */}
      {activeSubTab === 'duplicates' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <div style={{ fontSize: '14px', fontWeight: '600', color: '#ffffff' }}>
                Golden Record Deduplication Resolver
              </div>
              <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                Detect and merge conflicting multi-vendor supplier feeds into single authoritative SKUs
              </div>
            </div>
            <button onClick={loadDuplicates} className="btn btn-secondary btn-sm">
              Scan Duplicates
            </button>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {duplicates.map((dup, idx) => (
              <div
                key={idx}
                style={{
                  padding: '14px',
                  background: 'var(--bg-card)',
                  border: '1px solid var(--border-card)',
                  borderRadius: 'var(--radius-sm)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '16px',
                }}
              >
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', gap: '8px', marginBottom: '6px' }}>
                    <span className="badge badge-warning">
                      Risk: {dup.duplicate_risk} ({Math.round(dup.similarity_score * 100)}% Match)
                    </span>
                  </div>
                  <div style={{ fontSize: '13px', fontWeight: '600', color: '#ffffff' }}>
                    A: {dup.product_a_title}
                  </div>
                  <div style={{ fontSize: '12px', color: 'var(--text-dim)', marginTop: '2px' }}>
                    B: {dup.product_b_title}
                  </div>
                </div>

                <button
                  onClick={() => alert(`Resolved Golden Record for ${dup.product_a_title}`)}
                  className="btn btn-primary btn-sm"
                >
                  <GitMerge size={13} />
                  <span>Merge into Golden Master</span>
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ANOMALIES & AUTO-FIX */}
      {activeSubTab === 'anomalies' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <div className="table-wrapper">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Product SKU</th>
                  <th>Severity & Type</th>
                  <th>Detected Value vs Expected</th>
                  <th>AI Recommendation</th>
                  <th style={{ textAlign: 'right' }}>Action</th>
                </tr>
              </thead>
              <tbody>
                {anomalies.map((anom, idx) => (
                  <tr key={idx}>
                    <td>
                      <div style={{ fontWeight: '600', color: '#ffffff' }}>{anom.sku}</div>
                      <div style={{ fontSize: '11px', color: 'var(--text-dim)' }}>{anom.title}</div>
                    </td>
                    <td>
                      <span className={`badge ${anom.severity === 'CRITICAL' ? 'badge-danger' : 'badge-warning'}`}>
                        {anom.anomaly_type}
                      </span>
                    </td>
                    <td>
                      <div style={{ fontSize: '12px', color: 'var(--danger)' }}>
                        Detected: {String(anom.detected_value)}
                      </div>
                      <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                        Expected: {anom.expected_range_or_rule}
                      </div>
                    </td>
                    <td style={{ fontSize: '12px', color: 'var(--text-main)', maxWidth: '300px' }}>
                      {anom.ai_recommendation}
                    </td>
                    <td style={{ textAlign: 'right' }}>
                      <button
                        onClick={() => handleFixAnomaly(anom.product_id, anom.anomaly_type)}
                        className="btn btn-primary btn-sm"
                      >
                        <Sparkles size={13} />
                        <span>Auto-Fix</span>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
