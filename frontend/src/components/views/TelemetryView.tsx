'use client';

import React, { useState, useEffect } from 'react';
import {
  Activity,
  Radio,
  Shield,
  CheckCircle2,
  AlertTriangle,
  Info,
  Flame,
  Download,
  Trash2,
  RefreshCw,
  Search,
  Filter,
  Code,
  Check,
  Copy
} from 'lucide-react';
import { api } from '../../services/api';
import { PlatformEvent } from '../../types';

export const TelemetryView: React.FC = () => {
  const [events, setEvents] = useState<PlatformEvent[]>([]);
  const [severityFilter, setSeverityFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [isLoading, setIsLoading] = useState(false);
  const [autoRefresh, setAutoRefresh] = useState(true);
  const [expandedEventId, setExpandedEventId] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  useEffect(() => {
    fetchEvents();
  }, [severityFilter]);

  // Periodic polling when auto-refresh is active
  useEffect(() => {
    if (!autoRefresh) return;
    const interval = setInterval(() => {
      fetchEvents(false);
    }, 4000);
    return () => clearInterval(interval);
  }, [autoRefresh, severityFilter]);

  const fetchEvents = async (showLoading = true) => {
    if (showLoading) setIsLoading(true);
    try {
      const data = await api.getPlatformEvents({
        limit: 100,
        severity: severityFilter !== 'all' ? severityFilter : undefined,
      });
      setEvents(data);
    } catch (err) {
      console.error('Failed to load telemetry events', err);
    } finally {
      if (showLoading) setIsLoading(false);
    }
  };

  const handleClearEvents = async () => {
    if (!confirm('Are you sure you want to clear platform audit logs?')) return;
    try {
      await api.clearPlatformEvents();
      await fetchEvents();
    } catch (err: any) {
      alert(err.message || 'Failed to clear events');
    }
  };

  const handleDownloadLog = () => {
    const jsonStr = JSON.stringify(events, null, 2);
    const blob = new Blob([jsonStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `omnidata_audit_telemetry_${Date.now()}.json`;
    a.click();
  };

  const handleCopy = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const filteredEvents = events.filter((e) => {
    if (!searchQuery) return true;
    const q = searchQuery.toLowerCase();
    return (
      e.title.toLowerCase().includes(q) ||
      e.description.toLowerCase().includes(q) ||
      e.event_type.toLowerCase().includes(q) ||
      e.source.toLowerCase().includes(q)
    );
  });

  const getSeverityBadge = (sev: string) => {
    switch (sev.toUpperCase()) {
      case 'SUCCESS':
        return { color: '#10b981', bg: 'rgba(16,185,129,0.15)', icon: CheckCircle2 };
      case 'WARNING':
        return { color: '#f59e0b', bg: 'rgba(245,158,11,0.15)', icon: AlertTriangle };
      case 'ERROR':
        return { color: '#ef4444', bg: 'rgba(239,68,68,0.15)', icon: Flame };
      case 'SECURITY':
        return { color: '#ec4899', bg: 'rgba(236,72,153,0.15)', icon: Shield };
      default:
        return { color: '#38bdf8', bg: 'rgba(56,189,248,0.15)', icon: Info };
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      {/* Telemetry Header */}
      <div
        style={{
          background: 'var(--bg-card)',
          border: '1px solid var(--border-card)',
          borderRadius: 'var(--radius-md)',
          padding: '16px 20px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '16px',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div
            style={{
              width: '38px',
              height: '38px',
              borderRadius: '10px',
              background: 'rgba(56, 189, 248, 0.15)',
              color: '#38bdf8',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Activity size={20} />
          </div>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <h2 style={{ fontSize: '18px', fontWeight: 700, color: '#f8fafc', margin: 0 }}>
                Live Event Bus & Platform Telemetry
              </h2>
              <span
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '5px',
                  background: autoRefresh ? 'rgba(16,185,129,0.15)' : 'rgba(255,255,255,0.06)',
                  color: autoRefresh ? '#10b981' : '#94a3b8',
                  padding: '2px 8px',
                  borderRadius: '9999px',
                  fontSize: '11px',
                  fontWeight: 600,
                }}
              >
                <Radio size={12} className={autoRefresh ? 'pulse-green' : ''} />
                <span>{autoRefresh ? 'Live Stream 4s' : 'Paused'}</span>
              </span>
            </div>
            <p style={{ fontSize: '12px', color: '#94a3b8', margin: 0 }}>
              Real-time audit log of extraction events, LightGBM predictions, anomaly repairs, and ERP punchout cart syndications.
            </p>
          </div>
        </div>

        {/* Toolbar Controls */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <button
            onClick={() => setAutoRefresh(!autoRefresh)}
            style={{
              padding: '7px 12px',
              borderRadius: '6px',
              border: '1px solid rgba(255,255,255,0.1)',
              background: autoRefresh ? 'rgba(16,185,129,0.15)' : 'rgba(255,255,255,0.04)',
              color: autoRefresh ? '#10b981' : '#cbd5e1',
              fontSize: '12px',
              fontWeight: 500,
              cursor: 'pointer',
            }}
          >
            {autoRefresh ? 'Pause Stream' : 'Resume Stream'}
          </button>

          <button
            onClick={() => fetchEvents(true)}
            style={{
              padding: '7px 12px',
              borderRadius: '6px',
              border: '1px solid rgba(255,255,255,0.1)',
              background: 'rgba(255,255,255,0.04)',
              color: '#cbd5e1',
              fontSize: '12px',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '4px',
            }}
          >
            <RefreshCw size={13} className={isLoading ? 'spin' : ''} />
            <span>Refresh</span>
          </button>

          <button
            onClick={handleDownloadLog}
            style={{
              padding: '7px 12px',
              borderRadius: '6px',
              border: '1px solid rgba(255,255,255,0.1)',
              background: 'rgba(255,255,255,0.04)',
              color: '#cbd5e1',
              fontSize: '12px',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '4px',
            }}
          >
            <Download size={13} />
            <span>Export JSON</span>
          </button>

          <button
            onClick={handleClearEvents}
            style={{
              padding: '7px 12px',
              borderRadius: '6px',
              border: '1px solid rgba(239,68,68,0.3)',
              background: 'rgba(239,68,68,0.1)',
              color: '#f87171',
              fontSize: '12px',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '4px',
            }}
          >
            <Trash2 size={13} />
            <span>Clear</span>
          </button>
        </div>
      </div>

      {/* Filter Row */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: '12px',
          flexWrap: 'wrap',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', overflowX: 'auto' }}>
          {['all', 'SUCCESS', 'INFO', 'WARNING', 'ERROR', 'SECURITY'].map((sev) => {
            const isSelected = severityFilter === sev;
            return (
              <button
                key={sev}
                onClick={() => setSeverityFilter(sev)}
                style={{
                  padding: '6px 12px',
                  borderRadius: '6px',
                  border: isSelected ? '1px solid #38bdf8' : '1px solid rgba(255,255,255,0.08)',
                  background: isSelected ? 'rgba(56,189,248,0.15)' : 'rgba(15, 23, 42, 0.6)',
                  color: isSelected ? '#38bdf8' : '#94a3b8',
                  fontSize: '11px',
                  fontWeight: 600,
                  cursor: 'pointer',
                  textTransform: 'uppercase',
                }}
              >
                {sev}
              </button>
            );
          })}
        </div>

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            background: 'rgba(15, 23, 42, 0.8)',
            border: '1px solid rgba(255,255,255,0.1)',
            borderRadius: '6px',
            padding: '6px 10px',
            width: '280px',
          }}
        >
          <Search size={14} color="#64748b" />
          <input
            type="text"
            placeholder="Search events, sources, payloads..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            style={{
              background: 'transparent',
              border: 'none',
              color: '#fff',
              fontSize: '12px',
              outline: 'none',
              width: '100%',
            }}
          />
        </div>
      </div>

      {/* Events List */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
        {filteredEvents.length === 0 ? (
          <div
            style={{
              padding: '40px',
              textAlign: 'center',
              background: 'var(--bg-card)',
              borderRadius: 'var(--radius-md)',
              color: '#94a3b8',
            }}
          >
            No events matched the selected filter criteria.
          </div>
        ) : (
          filteredEvents.map((evt) => {
            const badge = getSeverityBadge(evt.severity);
            const Icon = badge.icon;
            const isExpanded = expandedEventId === evt.id;
            const isCopied = copiedId === evt.id;

            return (
              <div
                key={evt.id}
                style={{
                  background: 'var(--bg-card)',
                  border: '1px solid var(--border-card)',
                  borderRadius: '8px',
                  padding: '12px 16px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '8px',
                  transition: 'all 0.15s ease',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '12px' }}>
                  <div style={{ display: 'flex', alignItems: 'flex-start', gap: '10px' }}>
                    <div
                      style={{
                        width: '28px',
                        height: '28px',
                        borderRadius: '6px',
                        background: badge.bg,
                        color: badge.color,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        marginTop: '2px',
                      }}
                    >
                      <Icon size={16} />
                    </div>

                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                        <span style={{ fontSize: '13px', fontWeight: 600, color: '#f8fafc' }}>
                          {evt.title}
                        </span>
                        <span
                          style={{
                            fontSize: '9px',
                            padding: '1px 6px',
                            borderRadius: '4px',
                            background: badge.bg,
                            color: badge.color,
                            fontWeight: 700,
                            textTransform: 'uppercase',
                          }}
                        >
                          {evt.severity}
                        </span>
                        <span style={{ fontSize: '11px', color: '#64748b', fontFamily: 'monospace' }}>
                          [{evt.source}]
                        </span>
                      </div>

                      <div style={{ fontSize: '12px', color: '#94a3b8', marginTop: '2px' }}>
                        {evt.description}
                      </div>
                    </div>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', whiteSpace: 'nowrap' }}>
                    <span style={{ fontSize: '11px', color: '#64748b' }}>
                      {new Date(evt.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                    </span>

                    {evt.metadata && Object.keys(evt.metadata).length > 0 && (
                      <button
                        onClick={() => setExpandedEventId(isExpanded ? null : evt.id)}
                        style={{
                          background: isExpanded ? 'rgba(56,189,248,0.2)' : 'rgba(255,255,255,0.06)',
                          border: 'none',
                          color: isExpanded ? '#38bdf8' : '#cbd5e1',
                          padding: '4px 8px',
                          borderRadius: '4px',
                          fontSize: '10px',
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '3px',
                        }}
                      >
                        <Code size={11} />
                        <span>{isExpanded ? 'Hide Payload' : 'Payload'}</span>
                      </button>
                    )}

                    <button
                      onClick={() => handleCopy(evt.id, JSON.stringify(evt, null, 2))}
                      style={{
                        background: 'transparent',
                        border: 'none',
                        color: '#64748b',
                        cursor: 'pointer',
                        padding: '4px',
                      }}
                      title="Copy Event JSON"
                    >
                      {isCopied ? <Check size={13} color="#10b981" /> : <Copy size={13} />}
                    </button>
                  </div>
                </div>

                {/* Expanded Payload Inspector */}
                {isExpanded && evt.metadata && (
                  <div
                    style={{
                      marginTop: '4px',
                      background: '#080d14',
                      border: '1px solid rgba(255, 255, 255, 0.08)',
                      borderRadius: '6px',
                      padding: '10px 12px',
                      fontSize: '11px',
                      fontFamily: 'monospace',
                      color: '#38bdf8',
                      overflowX: 'auto',
                    }}
                  >
                    <pre style={{ margin: 0 }}>{JSON.stringify(evt.metadata, null, 2)}</pre>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
