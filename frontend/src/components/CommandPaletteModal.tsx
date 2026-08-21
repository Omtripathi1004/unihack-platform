'use client';

import React, { useState } from 'react';
import { TabId } from './NavTabs';
import {
  Search,
  BarChart3,
  Sparkles,
  GitCompare,
  Database,
  Share2,
  RefreshCw,
  User,
  X,
  Trophy,
  Activity,
  Bot
} from 'lucide-react';

interface CommandPaletteModalProps {
  isOpen: boolean;
  onClose: () => void;
  onNavigate: (tab: TabId) => void;
  onResetSeeds: () => void;
  onOpenAuth: () => void;
  onOpenCopilot?: () => void;
}

export const CommandPaletteModal: React.FC<CommandPaletteModalProps> = ({
  isOpen,
  onClose,
  onNavigate,
  onResetSeeds,
  onOpenAuth,
  onOpenCopilot,
}) => {
  if (!isOpen) return null;

  const [query, setQuery] = useState('');

  const commands = [
    {
      id: 'action_copilot',
      title: 'Ask AI Copilot Assistant (Ctrl+J)',
      subtitle: 'Natural language catalog querying, auto-fixing, and synthesis',
      icon: Bot,
      action: () => {
        if (onOpenCopilot) onOpenCopilot();
      },
    },
    {
      id: 'tab_overview',
      title: 'Navigate to Overview & Quality Health',
      subtitle: 'View executive KPIs, 3D spatial knowledge graph, and anomalies',
      icon: BarChart3,
      action: () => onNavigate('overview'),
    },
    {
      id: 'tab_studio',
      title: 'Open Studio & Ingestion',
      subtitle: 'Single product enricher, batch CSV, schemas, and blueprint OCR',
      icon: Sparkles,
      action: () => onNavigate('studio'),
    },
    {
      id: 'tab_harmonizer',
      title: 'Open B2B Master Harmonizer',
      subtitle: 'OEM cross-referencing, unit standardizer, and PunchOut cart',
      icon: GitCompare,
      action: () => onNavigate('harmonizer'),
    },
    {
      id: 'tab_prediction',
      title: 'Open LightGBM Predictive Intelligence',
      subtitle: 'Predict digital shelf readiness, monthly demand velocity, and return risk',
      icon: Sparkles,
      action: () => onNavigate('prediction'),
    },
    {
      id: 'tab_unihack',
      title: 'Open UniHack 2026 AI Arena & Ground Truth',
      subtitle: 'Evaluate model accuracy, latency, and view live competition leaderboard',
      icon: Trophy,
      action: () => onNavigate('unihack'),
    },
    {
      id: 'tab_catalog',
      title: 'Open Master Catalog Inventory',
      subtitle: 'Inspect golden records, 3D CAD digital twins, and semantic search',
      icon: Database,
      action: () => onNavigate('catalog'),
    },
    {
      id: 'tab_telemetry',
      title: 'Open Live Event Bus & Audit Stream',
      subtitle: 'Real-time extraction stream, security audit, and system telemetry',
      icon: Activity,
      action: () => onNavigate('telemetry'),
    },
    {
      id: 'tab_export',
      title: 'Open Commerce Export Hub',
      subtitle: 'Download B2B JSON, Shopify CSV, Amazon CSV, and webhook dispatcher',
      icon: Share2,
      action: () => onNavigate('export_api'),
    },
    {
      id: 'action_reset',
      title: 'Reset Demo Catalog Seeds',
      subtitle: 'Restore database to default standard industrial SKUs',
      icon: RefreshCw,
      action: onResetSeeds,
    },
    {
      id: 'action_auth',
      title: 'Open User Profile / Sign In',
      subtitle: 'Switch accounts or inspect API authorization token',
      icon: User,
      action: onOpenAuth,
    },
  ];

  const filteredCommands = commands.filter(
    (c) =>
      c.title.toLowerCase().includes(query.toLowerCase()) ||
      c.subtitle.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div
        className="modal-content"
        style={{ maxWidth: '620px', marginTop: '10vh' }}
        onClick={(e) => e.stopPropagation()}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            padding: '14px 18px',
            borderBottom: '1px solid var(--border-subtle)',
            gap: '10px',
          }}
        >
          <Search size={16} color="var(--primary)" />
          <input
            type="text"
            placeholder="Type a command or jump to feature..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            autoFocus
            style={{
              flex: 1,
              background: 'transparent',
              border: 'none',
              outline: 'none',
              color: '#ffffff',
              fontSize: '14px',
              fontFamily: 'inherit',
            }}
          />
          <span style={{ fontSize: '11px', color: 'var(--text-dim)', padding: '2px 6px', background: 'rgba(255,255,255,0.06)', borderRadius: '4px' }}>
            ESC
          </span>
        </div>

        <div style={{ maxHeight: '380px', overflowY: 'auto', padding: '8px' }}>
          {filteredCommands.map((cmd) => {
            const Icon = cmd.icon;
            return (
              <button
                key={cmd.id}
                onClick={() => {
                  cmd.action();
                  onClose();
                }}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px',
                  width: '100%',
                  padding: '10px 12px',
                  borderRadius: 'var(--radius-sm)',
                  border: '1px solid transparent',
                  background: 'transparent',
                  cursor: 'pointer',
                  textAlign: 'left',
                  color: 'var(--text-main)',
                  transition: 'background 0.15s ease',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.background = 'var(--bg-surface)';
                  e.currentTarget.style.borderColor = 'var(--border-subtle)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.background = 'transparent';
                  e.currentTarget.style.borderColor = 'transparent';
                }}
              >
                <div style={{ color: 'var(--primary)', display: 'flex', alignItems: 'center' }}>
                  <Icon size={16} />
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: '13px', fontWeight: '500', color: '#ffffff' }}>
                    {cmd.title}
                  </div>
                  <div style={{ fontSize: '11px', color: 'var(--text-dim)' }}>
                    {cmd.subtitle}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
