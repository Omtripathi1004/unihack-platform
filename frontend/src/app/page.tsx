'use client';

import React, { useState, useEffect } from 'react';
import { Header } from '../components/Header';
import { Background3D } from '../components/Background3D';
import { NavTabs, TabId } from '../components/NavTabs';
import { OverviewView } from '../components/views/OverviewView';
import { StudioView } from '../components/views/StudioView';
import { HarmonizerView } from '../components/views/HarmonizerView';
import { PredictionView } from '../components/views/PredictionView';
import { UniHackArenaView } from '../components/views/UniHackArenaView';
import { CatalogView } from '../components/views/CatalogView';
import { TelemetryView } from '../components/views/TelemetryView';
import { ExportApiView } from '../components/views/ExportApiView';
import { ProductDetailModal } from '../components/ProductDetailModal';
import { AuthModal } from '../components/AuthModal';
import { CommandPaletteModal } from '../components/CommandPaletteModal';
import { AICopilotDrawer } from '../components/AICopilotDrawer';
import { Sparkles } from 'lucide-react';

import { api } from '../services/api';
import { CatalogMetrics, EnrichedProduct, User, AnomalyFlag } from '../types';

export default function HomePage() {
  const [activeTab, setActiveTab] = useState<TabId>('overview');
  const [metrics, setMetrics] = useState<CatalogMetrics | null>(null);
  const [products, setProducts] = useState<EnrichedProduct[]>([]);
  const [anomalies, setAnomalies] = useState<AnomalyFlag[]>([]);
  const [user, setUser] = useState<User | null>(null);

  const [isResetting, setIsResetting] = useState(false);
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [isCommandPaletteOpen, setIsCommandPaletteOpen] = useState(false);
  const [isCopilotOpen, setIsCopilotOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<EnrichedProduct | null>(null);

  useEffect(() => {
    loadAllData();
  }, []);

  // Global Keyboard Shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Ctrl/Cmd + K: Command Palette
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setIsCommandPaletteOpen((prev) => !prev);
        return;
      }

      // Ctrl/Cmd + J: AI Copilot
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'j') {
        e.preventDefault();
        setIsCopilotOpen((prev) => !prev);
        return;
      }

      const target = e.target as HTMLElement;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable)) {
        return;
      }

      if (e.key === '1') setActiveTab('overview');
      else if (e.key === '2') setActiveTab('studio');
      else if (e.key === '3') setActiveTab('harmonizer');
      else if (e.key === '4') setActiveTab('prediction');
      else if (e.key === '5') setActiveTab('unihack');
      else if (e.key === '6') setActiveTab('catalog');
      else if (e.key === '7') setActiveTab('telemetry');
      else if (e.key === '8') setActiveTab('export_api');
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const loadAllData = async () => {
    try {
      const [m, prods, anoms, currentUser] = await Promise.all([
        api.getMetrics().catch(() => null),
        api.getProducts().catch(() => []),
        api.getAnomalies().catch(() => []),
        api.getCurrentUser().catch(() => null),
      ]);
      if (m) setMetrics(m);
      if (prods) setProducts(prods);
      if (anoms) setAnomalies(anoms);
      if (currentUser) setUser(currentUser);
    } catch (err) {
      console.error('Error loading catalog data', err);
    }
  };

  const handleResetSeeds = async () => {
    setIsResetting(true);
    try {
      await api.resetSeeds();
      await loadAllData();
    } catch (err: any) {
      alert(err.message || 'Failed to reset seeds');
    } finally {
      setIsResetting(false);
    }
  };

  const handleUpdateProduct = async (id: string, updates: Partial<EnrichedProduct>) => {
    try {
      const updated = await api.updateProduct(id, updates);
      setProducts((prev) => prev.map((p) => (p.id === id ? updated : p)));
      const m = await api.getMetrics();
      setMetrics(m);
    } catch (err: any) {
      alert(err.message || 'Update failed');
    }
  };

  const handleDeleteProduct = async (id: string) => {
    try {
      await api.deleteProduct(id);
      setProducts((prev) => prev.filter((p) => p.id !== id));
      const m = await api.getMetrics();
      setMetrics(m);
    } catch (err: any) {
      alert(err.message || 'Delete failed');
    }
  };

  const handleProductCreated = (prod: EnrichedProduct) => {
    setProducts((prev) => [prod, ...prev]);
    api.getMetrics().then((m) => setMetrics(m)).catch(() => null);
  };

  const handleFixAnomaly = async (productId: string, anomalyType: string) => {
    try {
      await api.fixAnomaly(productId, anomalyType);
      await loadAllData();
    } catch (err: any) {
      alert(err.message || 'Auto-fix failed');
    }
  };

  const pendingCount = products.filter((p) => !p.commerce_ready).length;

  return (
    <>
      <Background3D />
      <div className="app-container">
        <Header
          user={user}
          onOpenAuth={() => setIsAuthOpen(true)}
          onOpenCommandPalette={() => setIsCommandPaletteOpen(true)}
          onOpenCopilot={() => setIsCopilotOpen(true)}
          onResetSeeds={handleResetSeeds}
          isResetting={isResetting}
          totalProducts={products.length}
        />

        <NavTabs
          activeTab={activeTab}
          onChangeTab={setActiveTab}
          pendingCount={pendingCount}
          anomaliesCount={anomalies.length}
        />

        {activeTab === 'overview' && (
          <OverviewView
            metrics={metrics}
            products={products}
            anomalies={anomalies}
            onNavigate={setActiveTab}
            onFixAnomaly={handleFixAnomaly}
          />
        )}

        {activeTab === 'studio' && (
          <StudioView
            onProductCreated={handleProductCreated}
            onRefreshAll={loadAllData}
          />
        )}

        {activeTab === 'harmonizer' && (
          <HarmonizerView products={products} />
        )}

        {activeTab === 'prediction' && (
          <PredictionView />
        )}

        {activeTab === 'unihack' && (
          <UniHackArenaView />
        )}

        {activeTab === 'catalog' && (
          <CatalogView
            products={products}
            anomalies={anomalies}
            onSelectProduct={setSelectedProduct}
            onUpdateProduct={handleUpdateProduct}
            onDeleteProduct={handleDeleteProduct}
            onRefreshAll={loadAllData}
          />
        )}

        {activeTab === 'telemetry' && (
          <TelemetryView />
        )}

        {activeTab === 'export_api' && (
          <ExportApiView />
        )}

        <ProductDetailModal
          product={selectedProduct}
          onClose={() => setSelectedProduct(null)}
          onUpdate={handleUpdateProduct}
        />

        <AuthModal
          isOpen={isAuthOpen}
          onClose={() => setIsAuthOpen(false)}
          currentUser={user}
          onAuthSuccess={setUser}
          onLogout={() => {
            api.logout();
            setUser(null);
          }}
        />

        <CommandPaletteModal
          isOpen={isCommandPaletteOpen}
          onClose={() => setIsCommandPaletteOpen(false)}
          onNavigate={setActiveTab}
          onResetSeeds={handleResetSeeds}
          onOpenAuth={() => setIsAuthOpen(true)}
          onOpenCopilot={() => setIsCopilotOpen(true)}
        />

        <AICopilotDrawer
          isOpen={isCopilotOpen}
          onClose={() => setIsCopilotOpen(false)}
          onNavigateTab={setActiveTab}
          onRefreshCatalog={loadAllData}
        />

        {/* Floating AI Copilot Trigger Button */}
        {!isCopilotOpen && (
          <button
            onClick={() => setIsCopilotOpen(true)}
            style={{
              position: 'fixed',
              bottom: '24px',
              right: '24px',
              zIndex: 900,
              background: 'linear-gradient(135deg, #0284c7 0%, #a855f7 100%)',
              color: '#ffffff',
              border: '1px solid rgba(255,255,255,0.2)',
              borderRadius: '9999px',
              padding: '12px 20px',
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
              boxShadow: '0 8px 30px rgba(56, 189, 248, 0.4), 0 0 20px rgba(168, 85, 247, 0.3)',
              cursor: 'pointer',
              fontWeight: 600,
              fontSize: '13px',
              transition: 'transform 0.2s ease, box-shadow 0.2s ease',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = 'translateY(-2px) scale(1.03)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = 'translateY(0) scale(1)';
            }}
          >
            <Sparkles size={18} />
            <span>AI Copilot</span>
            <span style={{ fontSize: '11px', background: 'rgba(0,0,0,0.3)', padding: '2px 6px', borderRadius: '4px' }}>
              Ctrl+J
            </span>
          </button>
        )}
      </div>
    </>
  );
}
