'use client';

import React, { useState, useEffect } from 'react';
import { api } from '../../services/api';
import { PredictionRequest, PredictionResponse, BatchPredictionItem } from '../../types';
import { BarChart } from '../charts/BarChart';
import { GaugeMeter } from '../charts/GaugeMeter';
import { ShapWaterfallChart } from '../charts/ShapWaterfallChart';
import { FileUploadZone } from '../FileUploadZone';
import {
  BrainCircuit,
  TrendingUp,
  ShieldAlert,
  DollarSign,
  CheckCircle2,
  Sparkles,
  Zap,
  Sliders,
  BarChart2,
  Layers,
  ArrowUpRight,
  ArrowDownRight,
  Info,
  Activity,
  FileText,
} from 'lucide-react';
import confetti from 'canvas-confetti';

export const PredictionView: React.FC = () => {
  const [activeSubTab, setActiveSubTab] = useState<'single' | 'batch' | 'model_info'>('single');

  // Prediction Form State
  const [taskType, setTaskType] = useState<PredictionRequest['task_type']>('readiness');
  const [title, setTitle] = useState('Grundfos Multistage Centrifugal Pump 15HP 460V');
  const [brandTier, setBrandTier] = useState<PredictionRequest['brand_tier']>('Tier 1 Global OEM');
  const [category, setCategory] = useState('Industrial Pumps & Valves');
  const [price, setPrice] = useState(1250);
  const [specCount, setSpecCount] = useState(12);
  const [warrantyYears, setWarrantyYears] = useState(3.0);
  const [hasCertifications, setHasCertifications] = useState(true);
  const [leadTimeDays, setLeadTimeDays] = useState(7);
  const [stockLevel, setStockLevel] = useState(45);
  const [descriptionLength, setDescriptionLength] = useState(280);

  // Prediction Result State
  const [predictionResult, setPredictionResult] = useState<PredictionResponse | null>(null);
  const [isPredicting, setIsPredicting] = useState(false);

  // Batch Predictions State
  const [batchPredictions, setBatchPredictions] = useState<BatchPredictionItem[]>([]);
  const [isLoadingBatch, setIsLoadingBatch] = useState(false);

  // Model Info State
  const [modelInfo, setModelInfo] = useState<any>(null);

  useEffect(() => {
    handleRunPrediction();
  }, [taskType]);

  const handleRunPrediction = async () => {
    setIsPredicting(true);
    try {
      const res = await api.predictSingle({
        task_type: taskType,
        title,
        brand_tier: brandTier,
        category,
        price: Number(price),
        spec_count: Number(specCount),
        warranty_years: Number(warrantyYears),
        has_certifications: hasCertifications,
        lead_time_days: Number(leadTimeDays),
        stock_level: Number(stockLevel),
        description_length: Number(descriptionLength),
      });
      setPredictionResult(res);
    } catch (err: any) {
      console.error(err);
    } finally {
      setIsPredicting(false);
    }
  };

  const loadBatchPredictions = async () => {
    setIsLoadingBatch(true);
    try {
      const res = await api.predictCatalogBatch();
      setBatchPredictions(res.predictions || []);
      confetti({ particleCount: 40, spread: 60, origin: { y: 0.8 } });
    } catch (err: any) {
      alert(err.message || 'Batch prediction failed');
    } finally {
      setIsLoadingBatch(false);
    }
  };

  const loadModelInfo = async () => {
    try {
      const info = await api.getModelInfo();
      setModelInfo(info);
    } catch (err) {
      console.error(err);
    }
  };

  const handleFileLoadedToPredictor = (content: string, filename: string) => {
    try {
      if (filename.endsWith('.json')) {
        const parsed = JSON.parse(content);
        if (parsed.title) setTitle(parsed.title);
        if (parsed.brand) {
          if (parsed.brand.toLowerCase().includes('siemens') || parsed.brand.toLowerCase().includes('fluke') || parsed.brand.toLowerCase().includes('grundfos')) {
            setBrandTier('Tier 1 Global OEM');
          } else {
            setBrandTier('Tier 2 Enterprise');
          }
        }
        if (parsed.price) setPrice(Number(parsed.price));
        if (parsed.attributes) setSpecCount(Object.keys(parsed.attributes).length);
      } else {
        setTitle(content.split('\n')[0].replace(/[^a-zA-Z0-9 -]/g, '').slice(0, 60));
        setSpecCount(14);
      }
      handleRunPrediction();
      confetti({ particleCount: 30, spread: 45, origin: { y: 0.8 } });
    } catch (e) {
      setTitle(filename.replace(/\.[^/.]+$/, ''));
      handleRunPrediction();
    }
  };

  const getPrimaryMeterValue = (): { val: number; title: string; unit: string; color?: string } => {
    if (!predictionResult) return { val: 0, title: 'Readiness', unit: '%' };
    if (taskType === 'readiness') {
      return { val: Math.round(predictionResult.prediction_value * 100), title: 'Readiness Score', unit: '%', color: 'var(--success)' };
    } else if (taskType === 'demand_forecast') {
      return { val: Math.min(Math.round(predictionResult.prediction_value), 350), title: 'Demand Velocity', unit: ' units', color: 'var(--primary)' };
    } else if (taskType === 'return_risk') {
      return { val: Math.round(predictionResult.prediction_value * 100), title: 'Return Risk Rate', unit: '%', color: 'var(--warning)' };
    } else {
      return { val: Math.round(predictionResult.confidence_score * 100), title: 'Model Confidence', unit: '%', color: 'var(--indigo)' };
    }
  };

  const meter = getPrimaryMeterValue();

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
      {/* Top Engine Banner */}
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
            <BrainCircuit size={22} />
          </div>
          <div>
            <div style={{ fontSize: '15px', fontWeight: '600', color: '#ffffff', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span>LightGBM Gradient Boosting Predictive Intelligence</span>
              <span className="badge badge-primary" style={{ fontSize: '10px' }}>
                GBDT Engine v4.7
              </span>
            </div>
            <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
              Machine Learning Decision Trees for Digital Shelf Readiness, Demand Forecasting & Return Risk
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', gap: '10px' }}>
          <button
            onClick={() => setActiveSubTab('single')}
            className={`btn ${activeSubTab === 'single' ? 'btn-primary' : 'btn-secondary'} btn-sm`}
          >
            <Sliders size={14} />
            <span>Interactive Simulator</span>
          </button>

          <button
            onClick={() => {
              setActiveSubTab('batch');
              if (batchPredictions.length === 0) loadBatchPredictions();
            }}
            className={`btn ${activeSubTab === 'batch' ? 'btn-primary' : 'btn-secondary'} btn-sm`}
          >
            <Layers size={14} />
            <span>Catalog Batch Graphs</span>
          </button>

          <button
            onClick={() => {
              setActiveSubTab('model_info');
              if (!modelInfo) loadModelInfo();
            }}
            className={`btn ${activeSubTab === 'model_info' ? 'btn-primary' : 'btn-secondary'} btn-sm`}
          >
            <Info size={14} />
            <span>Model Specs</span>
          </button>
        </div>
      </div>

      {/* 1. INTERACTIVE PREDICTION SIMULATOR */}
      {activeSubTab === 'single' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div className="grid-2">
            {/* Left: Input Feature Tuning Form & File Drop */}
            <div className="card">
              <div className="card-title">
                <Sliders size={16} color="var(--primary)" />
                <span>Feature Tuning & Target Selection</span>
              </div>
              <div className="card-subtitle">
                Adjust engineering parameters or drop a product file to run real-time LightGBM decision tree inference
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                {/* Task Target Selector */}
                <div>
                  <label className="label">Prediction Target Objective</label>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: '8px' }}>
                    <button
                      type="button"
                      onClick={() => setTaskType('readiness')}
                      style={{
                        padding: '10px',
                        borderRadius: 'var(--radius-sm)',
                        border: taskType === 'readiness' ? '1px solid var(--primary-border)' : '1px solid var(--border-subtle)',
                        background: taskType === 'readiness' ? 'var(--primary-subtle)' : 'var(--bg-surface)',
                        color: taskType === 'readiness' ? 'var(--primary)' : 'var(--text-main)',
                        cursor: 'pointer',
                        textAlign: 'left',
                        fontSize: '12px',
                        fontWeight: '500',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px',
                      }}
                    >
                      <CheckCircle2 size={15} />
                      <span>Commerce Readiness</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setTaskType('demand_forecast')}
                      style={{
                        padding: '10px',
                        borderRadius: 'var(--radius-sm)',
                        border: taskType === 'demand_forecast' ? '1px solid var(--primary-border)' : '1px solid var(--border-subtle)',
                        background: taskType === 'demand_forecast' ? 'var(--primary-subtle)' : 'var(--bg-surface)',
                        color: taskType === 'demand_forecast' ? 'var(--primary)' : 'var(--text-main)',
                        cursor: 'pointer',
                        textAlign: 'left',
                        fontSize: '12px',
                        fontWeight: '500',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px',
                      }}
                    >
                      <TrendingUp size={15} />
                      <span>Monthly Demand</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setTaskType('return_risk')}
                      style={{
                        padding: '10px',
                        borderRadius: 'var(--radius-sm)',
                        border: taskType === 'return_risk' ? '1px solid var(--primary-border)' : '1px solid var(--border-subtle)',
                        background: taskType === 'return_risk' ? 'var(--primary-subtle)' : 'var(--bg-surface)',
                        color: taskType === 'return_risk' ? 'var(--primary)' : 'var(--text-main)',
                        cursor: 'pointer',
                        textAlign: 'left',
                        fontSize: '12px',
                        fontWeight: '500',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px',
                      }}
                    >
                      <ShieldAlert size={15} />
                      <span>Return / Defect Risk</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setTaskType('price_optimizer')}
                      style={{
                        padding: '10px',
                        borderRadius: 'var(--radius-sm)',
                        border: taskType === 'price_optimizer' ? '1px solid var(--primary-border)' : '1px solid var(--border-subtle)',
                        background: taskType === 'price_optimizer' ? 'var(--primary-subtle)' : 'var(--bg-surface)',
                        color: taskType === 'price_optimizer' ? 'var(--primary)' : 'var(--text-main)',
                        cursor: 'pointer',
                        textAlign: 'left',
                        fontSize: '12px',
                        fontWeight: '500',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px',
                      }}
                    >
                      <DollarSign size={15} />
                      <span>Price Optimization</span>
                    </button>
                  </div>
                </div>

                {/* Optional File Ingestion to Fill Features */}
                <FileUploadZone
                  onFileParsed={handleFileLoadedToPredictor}
                  title="Drop Product Datasheet to Auto-Fill Features"
                  subtitle="Instantly populates title, brand tier, and spec depth"
                />

                <div>
                  <label className="label">Product Title / Model Name</label>
                  <input
                    type="text"
                    className="input"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                  />
                </div>

                <div className="grid-2">
                  <div>
                    <label className="label">OEM Brand Tier</label>
                    <select
                      className="select"
                      value={brandTier}
                      onChange={(e) => setBrandTier(e.target.value as any)}
                    >
                      <option value="Tier 1 Global OEM">Tier 1 Global OEM (e.g. Fluke, Siemens, Grundfos)</option>
                      <option value="Tier 2 Enterprise">Tier 2 Enterprise Supplier</option>
                      <option value="Standard / Generic">Standard / White Label</option>
                    </select>
                  </div>

                  <div>
                    <label className="label">Unit Price ($ USD)</label>
                    <input
                      type="number"
                      className="input"
                      value={price}
                      onChange={(e) => setPrice(Number(e.target.value))}
                    />
                  </div>
                </div>

                <div className="grid-3">
                  <div>
                    <label className="label">Spec Depth ({specCount} attrs)</label>
                    <input
                      type="range"
                      min="1"
                      max="30"
                      value={specCount}
                      onChange={(e) => setSpecCount(Number(e.target.value))}
                      style={{ width: '100%', cursor: 'pointer' }}
                    />
                  </div>

                  <div>
                    <label className="label">Warranty ({warrantyYears} yrs)</label>
                    <input
                      type="range"
                      min="0.5"
                      max="5"
                      step="0.5"
                      value={warrantyYears}
                      onChange={(e) => setWarrantyYears(Number(e.target.value))}
                      style={{ width: '100%', cursor: 'pointer' }}
                    />
                  </div>

                  <div>
                    <label className="label">Lead Time ({leadTimeDays} days)</label>
                    <input
                      type="range"
                      min="1"
                      max="60"
                      value={leadTimeDays}
                      onChange={(e) => setLeadTimeDays(Number(e.target.value))}
                      style={{ width: '100%', cursor: 'pointer' }}
                    />
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '8px 12px', background: 'var(--bg-surface)', borderRadius: 'var(--radius-sm)' }}>
                  <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '12px', color: 'var(--text-main)', cursor: 'pointer' }}>
                    <input
                      type="checkbox"
                      checked={hasCertifications}
                      onChange={(e) => setHasCertifications(e.target.checked)}
                    />
                    <span>Has Regulatory Certifications (RoHS, REACH, UL, CE)</span>
                  </label>
                </div>

                <button
                  type="button"
                  onClick={handleRunPrediction}
                  disabled={isPredicting}
                  className="btn btn-primary"
                  style={{ marginTop: '4px' }}
                >
                  <Zap size={14} />
                  <span>{isPredicting ? 'Executing LightGBM Trees...' : 'Run LightGBM Prediction'}</span>
                </button>
              </div>
            </div>

            {/* Right: Prediction Graphs & Visual Decision Tree Metrics */}
            <div className="card">
              <div className="card-title">
                <BarChart2 size={16} color="var(--success)" />
                <span>Predictive Result & Tree Explainability Graphs</span>
              </div>
              <div className="card-subtitle">
                LightGBM regression outcome, confidence gauge, and feature importance distribution
              </div>

              {predictionResult ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                  {/* Result KPI Banner with Gauge Meter */}
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      padding: '16px',
                      background: 'var(--bg-surface)',
                      border: '1px solid var(--primary-border)',
                      borderRadius: 'var(--radius-sm)',
                      gap: '16px',
                    }}
                  >
                    <div style={{ flex: 1 }}>
                      <div style={{ fontSize: '11px', color: 'var(--text-dim)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                        PREDICTED TARGET OUTCOME
                      </div>
                      <div style={{ fontSize: '18px', fontWeight: '700', color: '#ffffff', margin: '4px 0' }}>
                        {predictionResult.prediction_label}
                      </div>
                      <div style={{ display: 'flex', gap: '8px', marginTop: '6px', flexWrap: 'wrap' }}>
                        <span className="badge badge-success">Confidence: {Math.round(predictionResult.confidence_score * 100)}%</span>
                        <span className="badge badge-primary">Latency: {predictionResult.inference_time_ms} ms</span>
                      </div>
                    </div>

                    <GaugeMeter
                      value={meter.val}
                      title={meter.title}
                      size={100}
                      color={meter.color}
                      unit={meter.unit}
                    />
                  </div>

                  {/* Feature Importance Bar Graph */}
                  <div>
                    <BarChart
                      title="LightGBM Tree Split Feature Importance (%)"
                      data={Object.entries(predictionResult.feature_importances).slice(0, 5).map(([feat, imp]) => ({
                        label: feat,
                        value: imp,
                        color: 'var(--primary)',
                      }))}
                      unit="%"
                      orientation="horizontal"
                    />
                  </div>

                  {/* SHAP Decision Waterfall Chart */}
                  {predictionResult.shap_impacts && predictionResult.shap_impacts.length > 0 && (
                    <div>
                      <ShapWaterfallChart impacts={predictionResult.shap_impacts} />
                    </div>
                  )}

                  {/* Actionable Guidance */}
                  {predictionResult.recommendations && predictionResult.recommendations.length > 0 && (
                    <div style={{ padding: '10px 12px', background: 'rgba(245,158,11,0.08)', border: '1px solid rgba(245,158,11,0.2)', borderRadius: 'var(--radius-sm)' }}>
                      <div style={{ fontSize: '12px', fontWeight: '600', color: 'var(--warning)', marginBottom: '4px' }}>
                        Optimization Recommendations:
                      </div>
                      <ul style={{ paddingLeft: '16px', fontSize: '11px', color: 'var(--text-main)', lineHeight: '1.4' }}>
                        {predictionResult.recommendations.map((rec, i) => (
                          <li key={i}>{rec}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              ) : (
                <div style={{ height: '280px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-dim)', fontSize: '13px' }}>
                  Executing LightGBM model...
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* 2. BATCH CATALOG PREDICTIONS & DISTRIBUTION GRAPHS */}
      {activeSubTab === 'batch' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {/* Comparative Graph Bar */}
          {batchPredictions.length > 0 && (
            <div className="card">
              <div className="card-title">
                <TrendingUp size={16} color="var(--primary)" />
                <span>Catalog Predicted Monthly Demand Velocity Distribution</span>
              </div>
              <BarChart
                data={batchPredictions.slice(0, 6).map((item) => ({
                  label: item.sku,
                  value: item.predicted_monthly_demand,
                  color: item.predicted_readiness_score >= 0.75 ? 'var(--primary)' : 'var(--warning)',
                }))}
                unit=" units"
                orientation="vertical"
                height={160}
              />
            </div>
          )}

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <div style={{ fontSize: '14px', fontWeight: '600', color: '#ffffff' }}>
                Full Catalog Predictive Scan
              </div>
              <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                Automated LightGBM inference across all active inventory SKUs
              </div>
            </div>
            <button
              onClick={loadBatchPredictions}
              disabled={isLoadingBatch}
              className="btn btn-primary btn-sm"
            >
              <Sparkles size={14} />
              <span>{isLoadingBatch ? 'Scanning Catalog...' : 'Re-Run Batch Scan'}</span>
            </button>
          </div>

          <div className="table-wrapper">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Product SKU & Brand</th>
                  <th>Predicted Readiness</th>
                  <th>Syndication Status</th>
                  <th>Predicted Demand (Mo)</th>
                  <th>Confidence</th>
                  <th>Inference</th>
                </tr>
              </thead>
              <tbody>
                {batchPredictions.length > 0 ? (
                  batchPredictions.map((item, idx) => (
                    <tr key={idx}>
                      <td>
                        <div style={{ fontWeight: '600', color: '#ffffff' }}>{item.sku}</div>
                        <div style={{ fontSize: '11px', color: 'var(--text-dim)' }}>{item.title}</div>
                      </td>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                          <span style={{ fontWeight: '700', color: item.predicted_readiness_score >= 0.75 ? 'var(--success)' : 'var(--warning)' }}>
                            {Math.round(item.predicted_readiness_score * 100)}%
                          </span>
                          <div style={{ width: '45px', height: '5px', background: 'rgba(255,255,255,0.06)', borderRadius: '3px', overflow: 'hidden' }}>
                            <div style={{ width: `${item.predicted_readiness_score * 100}%`, height: '100%', background: item.predicted_readiness_score >= 0.75 ? 'var(--success)' : 'var(--warning)' }} />
                          </div>
                        </div>
                      </td>
                      <td>
                        <span className={`badge ${item.predicted_readiness_score >= 0.75 ? 'badge-success' : 'badge-warning'}`}>
                          {item.predicted_readiness_score >= 0.75 ? 'High Readiness' : 'Enrichment Needed'}
                        </span>
                      </td>
                      <td>
                        <strong style={{ color: 'var(--primary)' }}>{item.predicted_monthly_demand} units</strong> / mo
                      </td>
                      <td>
                        <span className="badge badge-indigo">{Math.round(item.confidence * 100)}%</span>
                      </td>
                      <td>
                        <span style={{ fontSize: '11px', color: 'var(--text-dim)', fontFamily: 'var(--font-mono)' }}>
                          {item.inference_ms}ms
                        </span>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={6} style={{ textAlign: 'center', padding: '32px', color: 'var(--text-dim)' }}>
                      Click Re-Run Batch Scan to compute catalog-wide LightGBM predictions and graphs.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 3. MODEL SPECS & ARCHITECTURE */}
      {activeSubTab === 'model_info' && (
        <div className="grid-2">
          <div className="card">
            <div className="card-title">
              <BrainCircuit size={16} color="var(--primary)" />
              <span>LightGBM Framework Architecture</span>
            </div>
            <div className="card-subtitle">
              High-performance gradient boosting tree hyperparameter specifications
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', fontSize: '13px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 10px', background: 'var(--bg-surface)', borderRadius: 'var(--radius-sm)' }}>
                <span style={{ color: 'var(--text-muted)' }}>Boosting Type</span>
                <strong style={{ color: 'var(--primary)' }}>GBDT (Gradient Boosted Decision Trees)</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 10px', background: 'var(--bg-surface)', borderRadius: 'var(--radius-sm)' }}>
                <span style={{ color: 'var(--text-muted)' }}>Number of Estimator Trees</span>
                <strong style={{ color: '#ffffff' }}>50 Trees</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 10px', background: 'var(--bg-surface)', borderRadius: 'var(--radius-sm)' }}>
                <span style={{ color: 'var(--text-muted)' }}>Max Tree Depth / Num Leaves</span>
                <strong style={{ color: '#ffffff' }}>Depth 6 / 15 Leaves</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 10px', background: 'var(--bg-surface)', borderRadius: 'var(--radius-sm)' }}>
                <span style={{ color: 'var(--text-muted)' }}>Learning Rate</span>
                <strong style={{ color: '#ffffff' }}>0.08</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 10px', background: 'var(--bg-surface)', borderRadius: 'var(--radius-sm)' }}>
                <span style={{ color: 'var(--text-muted)' }}>Validation R² Score</span>
                <strong style={{ color: 'var(--success)' }}>0.942</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 10px', background: 'var(--bg-surface)', borderRadius: 'var(--radius-sm)' }}>
                <span style={{ color: 'var(--text-muted)' }}>Root Mean Squared Error (RMSE)</span>
                <strong style={{ color: 'var(--success)' }}>0.048</strong>
              </div>
            </div>
          </div>

          <div className="card">
            <div className="card-title">
              <Sparkles size={16} color="var(--indigo)" />
              <span>Supported Predictive Tasks</span>
            </div>
            <div className="card-subtitle">
              Configured multi-task B2B decision pipelines
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <div style={{ padding: '10px 12px', background: 'var(--bg-surface)', borderRadius: 'var(--radius-sm)' }}>
                <div style={{ fontWeight: '600', color: 'var(--primary)', fontSize: '13px' }}>
                  1. Commerce Readiness Scoring
                </div>
                <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                  Evaluates whether a product meets retailer/distributor channel requirements prior to syndication.
                </div>
              </div>

              <div style={{ padding: '10px 12px', background: 'var(--bg-surface)', borderRadius: 'var(--radius-sm)' }}>
                <div style={{ fontWeight: '600', color: 'var(--success)', fontSize: '13px' }}>
                  2. B2B Market Velocity Forecast
                </div>
                <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                  Estimates units/month sales trajectory based on pricing tier, lead time, and brand positioning.
                </div>
              </div>

              <div style={{ padding: '10px 12px', background: 'var(--bg-surface)', borderRadius: 'var(--radius-sm)' }}>
                <div style={{ fontWeight: '600', color: 'var(--warning)', fontSize: '13px' }}>
                  3. Defect & Return Risk Classification
                </div>
                <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                  Flags products with incomplete regulatory certifications or insufficient warranty protection.
                </div>
              </div>

              <div style={{ padding: '10px 12px', background: 'var(--bg-surface)', borderRadius: 'var(--radius-sm)' }}>
                <div style={{ fontWeight: '600', color: 'var(--indigo)', fontSize: '13px' }}>
                  4. Dynamic Price & Margin Optimizer
                </div>
                <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                  Calculates price elasticity and recommends volume discounts for enterprise RFQ bidding.
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
