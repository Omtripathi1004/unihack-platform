'use client';

import React, { useState } from 'react';
import { api } from '../../services/api';
import {
  Share2,
  Download,
  Terminal,
  Key,
  Webhook,
  ExternalLink,
  CheckCircle2,
  Copy,
} from 'lucide-react';

export const ExportApiView: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'export' | 'api_console' | 'webhooks'>('export');
  const [testEndpoint, setTestEndpoint] = useState('/api/metrics');
  const [apiResponse, setApiResponse] = useState<string>('');
  const [isLoadingApi, setIsLoadingApi] = useState(false);

  // Webhook Dispatch State
  const [webhookUrl, setWebhookUrl] = useState('https://webhook.site/demo-endpoint');
  const [webhookEventType, setWebhookEventType] = useState('catalog.record.published');
  const [webhookStatus, setWebhookStatus] = useState<string>('');
  const [isDispatching, setIsDispatching] = useState(false);

  const handleTestApi = async () => {
    setIsLoadingApi(true);
    setApiResponse('');
    try {
      const res = await fetch(testEndpoint);
      const data = await res.json();
      setApiResponse(JSON.stringify(data, null, 2));
    } catch (err: any) {
      setApiResponse(JSON.stringify({ error: err.message || 'Request failed' }, null, 2));
    } finally {
      setIsLoadingApi(false);
    }
  };

  const handleDispatchWebhook = async () => {
    setIsDispatching(true);
    setWebhookStatus('');
    try {
      const res = await api.dispatchWebhook({
        target_url: webhookUrl,
        event_type: webhookEventType,
      });
      setWebhookStatus(`Event dispatched! Payload Hash: ${res.payload_hash || 'SHA256-OK'}`);
    } catch (err: any) {
      setWebhookStatus(`Error: ${err.message}`);
    } finally {
      setIsDispatching(false);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
      {/* Sub Tabs */}
      <div style={{ display: 'flex', gap: '8px', borderBottom: '1px solid var(--border-card)', paddingBottom: '12px' }}>
        <button
          onClick={() => setActiveTab('export')}
          className={`btn ${activeTab === 'export' ? 'btn-primary' : 'btn-secondary'} btn-sm`}
        >
          <Download size={14} />
          <span>Commerce Export Hub</span>
        </button>

        <button
          onClick={() => setActiveTab('api_console')}
          className={`btn ${activeTab === 'api_console' ? 'btn-primary' : 'btn-secondary'} btn-sm`}
        >
          <Terminal size={14} />
          <span>Developer API Console</span>
        </button>

        <button
          onClick={() => setActiveTab('webhooks')}
          className={`btn ${activeTab === 'webhooks' ? 'btn-primary' : 'btn-secondary'} btn-sm`}
        >
          <Webhook size={14} />
          <span>Real-time Webhook Dispatcher</span>
        </button>
      </div>

      {/* EXPORT HUB */}
      {activeTab === 'export' && (
        <div className="grid-3">
          <div className="card">
            <div className="card-title">
              <Download size={16} color="var(--primary)" />
              <span>Enterprise B2B MDM JSON</span>
            </div>
            <div className="card-subtitle">
              Standardized JSON catalog with UNSPSC taxonomy, normalized spec attributes, and SEO metadata
            </div>
            <a
              href="/api/export/enterprise_b2b"
              download="enterprise_b2b_catalog_export.json"
              className="btn btn-primary"
              style={{ width: '100%', textDecoration: 'none' }}
            >
              <Download size={14} />
              <span>Download B2B MDM JSON</span>
            </a>
          </div>

          <div className="card">
            <div className="card-title">
              <Download size={16} color="var(--success)" />
              <span>Shopify Product CSV</span>
            </div>
            <div className="card-subtitle">
              Standard Shopify Matrix CSV format formatted for direct e-commerce store catalog import
            </div>
            <a
              href="/api/export/shopify"
              download="shopify_products_export.csv"
              className="btn btn-secondary"
              style={{ width: '100%', textDecoration: 'none' }}
            >
              <Download size={14} />
              <span>Download Shopify CSV</span>
            </a>
          </div>

          <div className="card">
            <div className="card-title">
              <Download size={16} color="var(--warning)" />
              <span>Amazon Inventory CSV</span>
            </div>
            <div className="card-subtitle">
              Amazon Seller Central bulk flat file format with standard bullet points and search keywords
            </div>
            <a
              href="/api/export/amazon"
              download="amazon_inventory_export.csv"
              className="btn btn-secondary"
              style={{ width: '100%', textDecoration: 'none' }}
            >
              <Download size={14} />
              <span>Download Amazon CSV</span>
            </a>
          </div>
        </div>
      )}

      {/* API CONSOLE */}
      {activeTab === 'api_console' && (
        <div className="grid-2">
          <div className="card">
            <div className="card-title">
              <Terminal size={16} color="var(--primary)" />
              <span>REST API Explorer</span>
            </div>
            <div className="card-subtitle">
              Direct live querying against the FastAPI intelligence engine
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div>
                <label className="label">Endpoint</label>
                <select
                  className="select"
                  value={testEndpoint}
                  onChange={(e) => setTestEndpoint(e.target.value)}
                >
                  <option value="/api/metrics">GET /api/metrics (Catalog Health & KPIs)</option>
                  <option value="/api/products">GET /api/products (All Golden SKUs)</option>
                  <option value="/api/intelligence/duplicates">GET /api/intelligence/duplicates</option>
                  <option value="/api/intelligence/anomalies">GET /api/intelligence/anomalies</option>
                  <option value="/api/b2b/cross-references">GET /api/b2b/cross-references</option>
                  <option value="/api/b2b/compliance-audit">GET /api/b2b/compliance-audit</option>
                  <option value="/api/schemas">GET /api/schemas (Available Schemas)</option>
                </select>
              </div>

              <div style={{ display: 'flex', gap: '10px' }}>
                <button
                  onClick={handleTestApi}
                  disabled={isLoadingApi}
                  className="btn btn-primary"
                >
                  <Terminal size={14} />
                  <span>{isLoadingApi ? 'Executing...' : 'Send Request'}</span>
                </button>

                <a
                  href="http://127.0.0.1:8000/docs"
                  target="_blank"
                  rel="noreferrer"
                  className="btn btn-secondary"
                  style={{ textDecoration: 'none' }}
                >
                  <span>Open Swagger Docs</span>
                  <ExternalLink size={13} />
                </a>
              </div>
            </div>
          </div>

          <div className="card">
            <div className="card-title">
              <CheckCircle2 size={16} color="var(--indigo)" />
              <span>Live Response</span>
            </div>
            <div className="card-subtitle">
              Formatted JSON response stream
            </div>

            <div
              style={{
                background: 'var(--bg-input)',
                padding: '12px',
                borderRadius: 'var(--radius-sm)',
                border: '1px solid var(--border-subtle)',
                minHeight: '220px',
                maxHeight: '340px',
                overflowY: 'auto',
              }}
            >
              <pre
                style={{
                  fontFamily: 'var(--font-mono)',
                  fontSize: '11px',
                  color: '#93c5fd',
                  margin: 0,
                }}
              >
                {apiResponse || '// Click Send Request to execute endpoint...'}
              </pre>
            </div>
          </div>
        </div>
      )}

      {/* WEBHOOKS */}
      {activeTab === 'webhooks' && (
        <div className="grid-2">
          <div className="card">
            <div className="card-title">
              <Webhook size={16} color="var(--primary)" />
              <span>ERP & E-Commerce Webhook Dispatcher</span>
            </div>
            <div className="card-subtitle">
              Publish real-time Master SKU updates to downstream ERPs (SAP, NetSuite, Shopify, BigCommerce)
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div>
                <label className="label">Target Webhook Endpoint URL</label>
                <input
                  type="text"
                  className="input"
                  value={webhookUrl}
                  onChange={(e) => setWebhookUrl(e.target.value)}
                />
              </div>

              <div>
                <label className="label">Event Subscription Type</label>
                <select
                  className="select"
                  value={webhookEventType}
                  onChange={(e) => setWebhookEventType(e.target.value)}
                >
                  <option value="catalog.record.published">catalog.record.published (New Golden SKU)</option>
                  <option value="spec.normalized.updated">spec.normalized.updated (Spec Change)</option>
                  <option value="oem.crossref.linked">oem.crossref.linked (Part Interchange)</option>
                  <option value="compliance.audit.completed">compliance.audit.completed (RoHS/REACH)</option>
                </select>
              </div>

              <button
                onClick={handleDispatchWebhook}
                disabled={isDispatching}
                className="btn btn-primary"
              >
                <Webhook size={14} />
                <span>{isDispatching ? 'Dispatching...' : 'Dispatch Webhook Event'}</span>
              </button>

              {webhookStatus && (
                <div
                  style={{
                    padding: '10px 12px',
                    background: 'var(--bg-surface)',
                    border: '1px solid var(--primary-border)',
                    borderRadius: 'var(--radius-sm)',
                    fontSize: '12px',
                    color: 'var(--primary)',
                  }}
                >
                  {webhookStatus}
                </div>
              )}
            </div>
          </div>

          <div className="card">
            <div className="card-title">
              <Key size={16} color="var(--indigo)" />
              <span>Security & Integration Keys</span>
            </div>
            <div className="card-subtitle">
              HMAC signature verification for secure ERP webhooks
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', fontSize: '12px' }}>
              <div style={{ padding: '10px 12px', background: 'var(--bg-surface)', borderRadius: 'var(--radius-sm)' }}>
                <div style={{ fontWeight: '600', color: '#ffffff', marginBottom: '2px' }}>HMAC Header</div>
                <div style={{ fontFamily: 'var(--font-mono)', color: 'var(--primary)' }}>
                  X-OmniCatalog-Signature-256
                </div>
              </div>

              <div style={{ padding: '10px 12px', background: 'var(--bg-surface)', borderRadius: 'var(--radius-sm)' }}>
                <div style={{ fontWeight: '600', color: '#ffffff', marginBottom: '2px' }}>Retry Strategy</div>
                <div style={{ color: 'var(--text-muted)' }}>
                  Exponential backoff: 3 retries (1s, 5s, 30s)
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
