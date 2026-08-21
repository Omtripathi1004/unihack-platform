'use client';

import React from 'react';
import { Layers, Database, RefreshCw, User as UserIcon, Command, CheckCircle2, ShieldCheck, Sparkles } from 'lucide-react';
import { User } from '../types';

interface HeaderProps {
  user: User | null;
  onOpenAuth: () => void;
  onOpenCommandPalette: () => void;
  onOpenCopilot: () => void;
  onResetSeeds: () => void;
  isResetting: boolean;
  totalProducts: number;
}

export const Header: React.FC<HeaderProps> = ({
  user,
  onOpenAuth,
  onOpenCommandPalette,
  onOpenCopilot,
  onResetSeeds,
  isResetting,
  totalProducts,
}) => {
  return (
    <header className="header-glass">
      <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
        <div
          style={{
            width: '36px',
            height: '36px',
            borderRadius: '8px',
            background: 'linear-gradient(135deg, rgba(56,189,248,0.2) 0%, rgba(129,140,248,0.2) 100%)',
            border: '1px solid rgba(56,189,248,0.3)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'var(--primary)',
          }}
        >
          <Layers size={20} />
        </div>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ fontSize: '16px', fontWeight: '700', letterSpacing: '-0.02em', color: '#ffffff' }}>
              OmniData <span style={{ color: 'var(--primary)', fontWeight: '600' }}>Master MDM</span>
            </span>
            <span className="badge badge-primary" style={{ fontSize: '10px', padding: '2px 6px' }}>
              v4.0 Next.js
            </span>
          </div>
          <p style={{ fontSize: '11px', color: 'var(--text-muted)', margin: 0 }}>
            Enterprise B2B Catalog Intelligence & Spec Harmonization
          </p>
        </div>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            padding: '4px 10px',
            background: 'rgba(16, 185, 129, 0.08)',
            border: '1px solid rgba(16, 185, 129, 0.2)',
            borderRadius: 'var(--radius-sm)',
            fontSize: '12px',
            color: 'var(--success)',
          }}
        >
          <CheckCircle2 size={13} />
          <span>{totalProducts} SKU Golden Records</span>
        </div>

        {/* AI Copilot Button */}
        <button
          onClick={onOpenCopilot}
          className="btn"
          style={{
            background: 'linear-gradient(135deg, rgba(2, 132, 199, 0.35) 0%, rgba(168, 85, 247, 0.35) 100%)',
            border: '1px solid rgba(56, 189, 248, 0.5)',
            color: '#ffffff',
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            padding: '6px 12px',
            borderRadius: 'var(--radius-sm)',
            fontSize: '12px',
            fontWeight: 600,
            cursor: 'pointer',
            boxShadow: '0 0 12px rgba(56, 189, 248, 0.25)',
          }}
          title="Open OmniData Copilot (Ctrl+J)"
        >
          <Sparkles size={14} color="#38bdf8" />
          <span>AI Copilot</span>
          <span style={{ fontSize: '10px', color: 'rgba(255,255,255,0.6)', background: 'rgba(0,0,0,0.3)', padding: '1px 4px', borderRadius: '3px' }}>
            Ctrl+J
          </span>
        </button>

        <button
          onClick={onOpenCommandPalette}
          className="btn btn-secondary btn-sm"
          title="Open Command Palette (Ctrl+K)"
          style={{ gap: '6px' }}
        >
          <Command size={13} />
          <span style={{ fontSize: '11px', color: 'var(--text-dim)' }}>Ctrl+K</span>
        </button>

        <button
          onClick={onResetSeeds}
          disabled={isResetting}
          className="btn btn-secondary btn-sm"
          title="Reset to standard enterprise demo dataset"
        >
          <RefreshCw size={13} className={isResetting ? 'animate-spin' : ''} />
          <span>{isResetting ? 'Resetting...' : 'Reset Seeds'}</span>
        </button>

        <button
          onClick={onOpenAuth}
          className="btn btn-secondary btn-sm"
          style={{
            background: user ? 'var(--primary-subtle)' : undefined,
            borderColor: user ? 'var(--primary-border)' : undefined,
          }}
        >
          <UserIcon size={14} color={user ? 'var(--primary)' : 'var(--text-muted)'} />
          <span>{user ? user.name.split(' ')[0] : 'Sign In'}</span>
          {user && (
            <span className="badge badge-primary" style={{ fontSize: '9px', padding: '1px 5px' }}>
              {user.role}
            </span>
          )}
        </button>
      </div>
    </header>
  );
};
