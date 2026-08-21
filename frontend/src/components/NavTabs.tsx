'use client';

import React from 'react';
import { BarChart3, Sparkles, GitCompare, Database, BrainCircuit, Share2, Trophy, Activity } from 'lucide-react';

export type TabId = 'overview' | 'studio' | 'harmonizer' | 'prediction' | 'unihack' | 'catalog' | 'telemetry' | 'export_api';

interface NavTabsProps {
  activeTab: TabId;
  onChangeTab: (tab: TabId) => void;
  pendingCount?: number;
  anomaliesCount?: number;
}

export const NavTabs: React.FC<NavTabsProps> = ({
  activeTab,
  onChangeTab,
  pendingCount = 0,
  anomaliesCount = 0,
}) => {
  const tabs = [
    {
      id: 'overview' as TabId,
      label: 'Overview & Quality',
      icon: BarChart3,
      desc: 'KPIs & Completeness',
    },
    {
      id: 'studio' as TabId,
      label: 'Studio & Ingestion',
      icon: Sparkles,
      desc: 'AI Extraction & Schemas',
    },
    {
      id: 'harmonizer' as TabId,
      label: 'B2B Harmonizer',
      icon: GitCompare,
      desc: 'Interchange & PunchOut',
    },
    {
      id: 'prediction' as TabId,
      label: 'LightGBM Predictor',
      icon: BrainCircuit,
      desc: 'Demand & Risk AI',
      badge: 'ML Engine',
      badgeType: 'primary',
    },
    {
      id: 'unihack' as TabId,
      label: 'UniHack Arena',
      icon: Trophy,
      desc: 'Benchmark & Ground Truth',
      badge: 'Rank #1',
      badgeType: 'success',
    },
    {
      id: 'catalog' as TabId,
      label: 'Master Catalog',
      icon: Database,
      desc: 'Inventory & 3D Twins',
      badge: pendingCount > 0 ? `${pendingCount} Pending` : undefined,
      badgeType: 'warning',
    },
    {
      id: 'telemetry' as TabId,
      label: 'Event Bus',
      icon: Activity,
      desc: 'Live Telemetry & Audit',
    },
    {
      id: 'export_api' as TabId,
      label: 'Export & API Hub',
      icon: Share2,
      desc: 'Shopify, Amazon & cXML',
    },
  ];

  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: '6px',
        padding: '6px',
        background: 'var(--bg-surface)',
        border: '1px solid var(--border-card)',
        borderRadius: 'var(--radius-md)',
        overflowX: 'auto',
      }}
    >
      {tabs.map((t) => {
        const Icon = t.icon;
        const isActive = activeTab === t.id;
        return (
          <button
            key={t.id}
            onClick={() => onChangeTab(t.id)}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              padding: '8px 12px',
              borderRadius: 'var(--radius-sm)',
              border: isActive
                ? '1px solid var(--primary-border)'
                : '1px solid transparent',
              background: isActive
                ? 'var(--bg-card-active)'
                : 'transparent',
              color: isActive ? '#ffffff' : 'var(--text-muted)',
              cursor: 'pointer',
              transition: 'all 0.15s ease',
              fontFamily: 'inherit',
              whiteSpace: 'nowrap',
              flex: '1 0 auto',
            }}
          >
            <div
              style={{
                color: isActive ? 'var(--primary)' : 'var(--text-dim)',
                display: 'flex',
                alignItems: 'center',
              }}
            >
              <Icon size={16} />
            </div>
            <div style={{ textAlign: 'left' }}>
              <div
                style={{
                  fontSize: '12px',
                  fontWeight: isActive ? 600 : 500,
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                }}
              >
                <span>{t.label}</span>
                {t.badge && (
                  <span
                    className={`badge badge-${t.badgeType || 'primary'}`}
                    style={{ fontSize: '9px', padding: '1px 5px' }}
                  >
                    {t.badge}
                  </span>
                )}
              </div>
              <div style={{ fontSize: '10px', color: 'var(--text-dim)' }}>
                {t.desc}
              </div>
            </div>
          </button>
        );
      })}
    </div>
  );
};
