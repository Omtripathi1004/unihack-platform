'use client';

import React, { useState } from 'react';
import { api } from '../../services/api';
import { EnrichedProduct, StructuredTransformResponse } from '../../types';
import { FileUploadZone } from '../FileUploadZone';
import { BarChart } from '../charts/BarChart';
import { GaugeMeter } from '../charts/GaugeMeter';
import {
  Sparkles,
  Layers,
  FileText,
  UploadCloud,
  CheckCircle2,
  Database,
  Cpu,
  RefreshCw,
  Copy,
  ScanLine,
  BarChart2,
  ShieldCheck,
} from 'lucide-react';
import confetti from 'canvas-confetti';

interface StudioViewProps {
  onProductCreated: (prod: EnrichedProduct) => void;
  onRefreshAll: () => Promise<void>;
}

export const StudioView: React.FC<StudioViewProps> = ({
  onProductCreated,
  onRefreshAll,
}) => {
  const [activeSubTab, setActiveSubTab] = useState<'single' | 'batch' | 'transformer' | 'ocr'>('transformer');

  // Single Ingestion State
  const [singleForm, setSingleForm] = useState({
    title: 'Fluke 87V MAX Heavy Duty Industrial Digital Multimeter with IP67 Waterproof Rating',
    brand: 'Fluke Corporation',
    category: 'Test & Measurement',
    sku: 'FLK-87V-MAX',
    raw_specs: 'Operating Temp: -40C to +55C, IP67 waterproof & dustproof, 4.5 digit display (20,000 count), CAT IV 600V / CAT III 1000V safety rated, 800V transient protection, battery life 800 hrs',
  });
  const [isEnrichingSingle, setIsEnrichingSingle] = useState(false);
  const [enrichedResult, setEnrichedResult] = useState<EnrichedProduct | null>(null);

  // Batch & Synthetic State
  const [syntheticCount, setSyntheticCount] = useState(5);
  const [syntheticCategory, setSyntheticCategory] = useState('Industrial Pumps & Valves');
  const [isGeneratingSynthetic, setIsGeneratingSynthetic] = useState(false);
  const [syntheticResultMsg, setSyntheticResultMsg] = useState('');

  // Universal Transformer State
  const [transformerText, setTransformerText] = useState(
    `GRUNDFOS CR 15-4 A-A-A-E-HQQE Industrial Multistage Centrifugal Pump
Part Number: 96501832
Max Flow Rate: 100 GPM (22.7 m3/h) at 3500 RPM
Head Max: 215 ft (65.5 m)
Motor Power: 7.5 HP (5.5 kW), 3-Phase 230/460V 60Hz
Impeller Material: AISI 304 Stainless Steel
Port Connection: ANSI 2" 250 lb Flange
Max Operating Pressure: 362 PSI (25 bar) at 248°F (120°C)`
  );
  const [schemaType, setSchemaType] = useState('product');
  const [isTransforming, setIsTransforming] = useState(false);
  const [transformResult, setTransformResult] = useState<StructuredTransformResponse | null>(null);

  // OCR Spec Extractor State
  const [ocrText, setOcrText] = useState(
    `EATON XTCE018C10A Heavy-Duty IEC Contactor - 3-Pole 18A Frame C
Coil Voltage: 120V 60Hz / 110V 50Hz
Horsepower Ratings: 2HP @ 115V 1Ph, 3HP @ 230V 1Ph, 5HP @ 200V 3Ph, 5HP @ 230V 3Ph, 10HP @ 460V 3Ph, 15HP @ 575V 3Ph
Auxiliary Contact: 1NO Built-in
Terminal Type: Screw Clamps (AWG 18-10)
Standards: UL 508, CSA C22.2, IEC/EN 60947, CE Marked, RoHS Compliant`
  );
  const [isOcrProcessing, setIsOcrProcessing] = useState(false);

  const handleEnrichSingle = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsEnrichingSingle(true);
    try {
      const rawInput = {
        title: singleForm.title,
        brand: singleForm.brand,
        category: singleForm.category,
        sku: singleForm.sku,
        raw_specs: singleForm.raw_specs,
        description: `Industrial high performance ${singleForm.title}. Built by ${singleForm.brand}. Specifications: ${singleForm.raw_specs}`,
      };
      const res = await api.enrichSingle(rawInput);
      setEnrichedResult(res);
      onProductCreated(res);
      confetti({ particleCount: 50, spread: 60, origin: { y: 0.8 } });
    } catch (err: any) {
      alert(err.message || 'Enrichment failed');
    } finally {
      setIsEnrichingSingle(false);
    }
  };

  const handleGenerateSynthetic = async () => {
    setIsGeneratingSynthetic(true);
    setSyntheticResultMsg('');
    try {
      const prods = await api.generateSynthetic(syntheticCount, syntheticCategory);
      setSyntheticResultMsg(`Successfully generated ${prods.length} enriched golden records!`);
      await onRefreshAll();
      confetti({ particleCount: 60, spread: 70, origin: { y: 0.8 } });
    } catch (err: any) {
      alert(err.message || 'Synthetic generation failed');
    } finally {
      setIsGeneratingSynthetic(false);
    }
  };

  const handleRunTransformer = async () => {
    setIsTransforming(true);
    try {
      const res = await api.transformStructured({
        input_text: transformerText,
        schema_type: schemaType,
        confidence_threshold: 0.8,
        strict_validation: true,
      });
      setTransformResult(res);
      confetti({ particleCount: 40, spread: 50, origin: { y: 0.8 } });
    } catch (err: any) {
      alert(err.message || 'Transformation failed');
    } finally {
      setIsTransforming(false);
    }
  };

  const handleOcrExtract = async () => {
    setIsOcrProcessing(true);
    try {
      const res = await api.transformStructured({
        input_text: ocrText,
        schema_type: 'product',
        confidence_threshold: 0.85,
      });
      setTransformResult(res);
      setActiveSubTab('transformer');
      confetti({ particleCount: 40, spread: 50, origin: { y: 0.8 } });
    } catch (err: any) {
      alert(err.message || 'OCR extraction failed');
    } finally {
      setIsOcrProcessing(false);
    }
  };

  const handleFileUploaded = (content: string, filename: string) => {
    setTransformerText(content);
    if (filename.endsWith('.json')) setSchemaType('product');
    else if (filename.toLowerCase().includes('invoice')) setSchemaType('invoice');
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
      {/* Sub-Navigation */}
      <div style={{ display: 'flex', gap: '8px', borderBottom: '1px solid var(--border-card)', paddingBottom: '12px' }}>
        <button
          onClick={() => setActiveSubTab('transformer')}
          className={`btn ${activeSubTab === 'transformer' ? 'btn-primary' : 'btn-secondary'} btn-sm`}
        >
          <Cpu size={14} />
          <span>Universal Transformer & File Ingestion</span>
        </button>

        <button
          onClick={() => setActiveSubTab('single')}
          className={`btn ${activeSubTab === 'single' ? 'btn-primary' : 'btn-secondary'} btn-sm`}
        >
          <Sparkles size={14} />
          <span>Single Item Ingestion</span>
        </button>

        <button
          onClick={() => setActiveSubTab('batch')}
          className={`btn ${activeSubTab === 'batch' ? 'btn-primary' : 'btn-secondary'} btn-sm`}
        >
          <UploadCloud size={14} />
          <span>Batch & Synthetic Generator</span>
        </button>

        <button
          onClick={() => setActiveSubTab('ocr')}
          className={`btn ${activeSubTab === 'ocr' ? 'btn-primary' : 'btn-secondary'} btn-sm`}
        >
          <ScanLine size={14} />
          <span>Datasheet OCR Extractor</span>
        </button>
      </div>

      {/* 1. UNIVERSAL TRANSFORMER & FILE INPUT */}
      {activeSubTab === 'transformer' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div className="grid-2">
            {/* Left: File Ingestion & Text Input */}
            <div className="card">
              <div className="card-title">
                <UploadCloud size={16} color="var(--primary)" />
                <span>File Upload & Raw Data Stream</span>
              </div>
              <div className="card-subtitle">
                Upload technical PDF datasheets, CSV inventory feeds, or paste unstructured text
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                <FileUploadZone
                  onFileParsed={handleFileUploaded}
                  title="Drag & Drop Technical Datasheet or Feed"
                  subtitle="Supports PDF, CSV, JSON, TXT cutsheets and engineering notes"
                />

                <div className="grid-2">
                  <div>
                    <label className="label">Target Structured Schema</label>
                    <select
                      className="select"
                      value={schemaType}
                      onChange={(e) => setSchemaType(e.target.value)}
                    >
                      <option value="product">⚡ E-Commerce & Industrial Catalog</option>
                      <option value="invoice">🧾 Procurement Invoice & PO</option>
                      <option value="lead_crm">💼 B2B Sales Lead & CRM Contact</option>
                      <option value="medical_device">🔬 Medical & Scientific Device Spec</option>
                    </select>
                  </div>
                  <div>
                    <label className="label">Parsing Confidence Threshold</label>
                    <select className="select">
                      <option value="0.80">Strict High Precision (&gt;80%)</option>
                      <option value="0.70">Balanced Standard (&gt;70%)</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="label">Raw Unstructured Text Content</label>
                  <textarea
                    className="textarea"
                    rows={6}
                    value={transformerText}
                    onChange={(e) => setTransformerText(e.target.value)}
                  />
                </div>

                <button
                  onClick={handleRunTransformer}
                  disabled={isTransforming}
                  className="btn btn-primary"
                >
                  <Cpu size={15} />
                  <span>{isTransforming ? 'Transforming & Generating Graphs...' : 'Execute Universal Transformer'}</span>
                </button>
              </div>
            </div>

            {/* Right: Visual Structured Data Graphs */}
            <div className="card">
              <div className="card-title">
                <BarChart2 size={16} color="var(--success)" />
                <span>Structured Data Quality Graphs & Metrics</span>
              </div>
              <div className="card-subtitle">
                Extraction coverage, validation summary, and attribute confidence breakdown
              </div>

              {transformResult ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                  {/* Gauge Meters Row */}
                  <div style={{ display: 'flex', justifyContent: 'space-around', padding: '12px 0', borderBottom: '1px solid var(--border-subtle)' }}>
                    <GaugeMeter
                      value={Math.round(transformResult.validation_summary.completeness_score * 100)}
                      title="Completeness"
                      subtitle={`${transformResult.validation_summary.fields_extracted} / ${transformResult.validation_summary.fields_total} fields`}
                      size={110}
                      color="var(--primary)"
                    />
                    <GaugeMeter
                      value={Math.round(transformResult.validation_summary.accuracy_score * 100)}
                      title="Validation Accuracy"
                      subtitle={`${transformResult.validation_summary.validation_checks_passed} checks passed`}
                      size={110}
                      color="var(--success)"
                    />
                  </div>

                  {/* Confidence Score Bar Chart per Extracted Attribute */}
                  <div>
                    <BarChart
                      title="Extracted Field Confidence Distribution (%)"
                      data={Object.entries(transformResult.provenance_map).slice(0, 6).map(([key, prov]) => ({
                        label: key,
                        value: Math.round(prov.confidence * 100),
                        badge: prov.validation_status,
                        color: prov.confidence >= 0.9 ? 'var(--success)' : (prov.confidence >= 0.75 ? 'var(--primary)' : 'var(--warning)'),
                      }))}
                      unit="%"
                      orientation="horizontal"
                    />
                  </div>

                  {/* Latency & Schema Info */}
                  <div style={{ display: 'flex', gap: '8px', fontSize: '11px', color: 'var(--text-muted)' }}>
                    <span className="badge badge-primary">Latency: {transformResult.processing_time_ms}ms</span>
                    <span className="badge badge-indigo">Schema: {transformResult.schema_type}</span>
                    <span className="badge badge-success">TxID: {transformResult.transaction_id.slice(0, 8)}</span>
                  </div>
                </div>
              ) : (
                <div
                  style={{
                    height: '280px',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: 'var(--text-dim)',
                    fontSize: '13px',
                    textAlign: 'center',
                    padding: '20px',
                  }}
                >
                  <BarChart2 size={36} style={{ marginBottom: '12px', opacity: 0.4 }} />
                  <span>Execute transformer to visualize structured data graphs and confidence distributions.</span>
                </div>
              )}
            </div>
          </div>

          {/* Structured JSON Schema Viewer & Provenance Map */}
          {transformResult && (
            <div className="grid-2">
              <div className="card">
                <div className="card-title">
                  <FileText size={16} color="var(--primary)" />
                  <span>Validated Structured JSON Schema</span>
                </div>
                <div
                  style={{
                    background: 'var(--bg-input)',
                    padding: '12px',
                    borderRadius: 'var(--radius-sm)',
                    border: '1px solid var(--border-subtle)',
                    maxHeight: '260px',
                    overflowY: 'auto',
                  }}
                >
                  <pre style={{ fontFamily: 'var(--font-mono)', fontSize: '11px', color: '#a5f3fc', margin: 0 }}>
                    {JSON.stringify(transformResult.structured_data, null, 2)}
                  </pre>
                </div>
              </div>

              <div className="card">
                <div className="card-title">
                  <ShieldCheck size={16} color="var(--success)" />
                  <span>Provenance & Source Snippet Attribution</span>
                </div>
                <div style={{ maxHeight: '260px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '6px' }}>
                  {Object.entries(transformResult.provenance_map).map(([key, prov]) => (
                    <div
                      key={key}
                      style={{
                        padding: '8px 10px',
                        background: 'var(--bg-surface)',
                        borderRadius: 'var(--radius-sm)',
                        border: '1px solid var(--border-subtle)',
                        fontSize: '11px',
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '2px' }}>
                        <strong style={{ color: 'var(--primary)' }}>{key}:</strong>
                        <span style={{ color: 'var(--success)' }}>{Math.round(prov.confidence * 100)}% confidence</span>
                      </div>
                      <div style={{ color: 'var(--text-main)', fontWeight: '500' }}>
                        Extracted: {String(prov.extracted_value)}
                      </div>
                      <div style={{ color: 'var(--text-dim)', fontStyle: 'italic', marginTop: '2px' }}>
                        &ldquo;{prov.source_snippet}&rdquo;
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* 2. SINGLE INGESTION */}
      {activeSubTab === 'single' && (
        <div className="grid-2">
          <div className="card">
            <div className="card-title">
              <Sparkles size={16} color="var(--primary)" />
              <span>AI Product Spec Enricher</span>
            </div>
            <div className="card-subtitle">
              Convert raw unstructured technical specs into standardized B2B catalog items
            </div>

            <form onSubmit={handleEnrichSingle} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div>
                <label className="label">Product Title / Model Name</label>
                <input
                  type="text"
                  className="input"
                  value={singleForm.title}
                  onChange={(e) => setSingleForm({ ...singleForm, title: e.target.value })}
                  required
                />
              </div>

              <div className="grid-2">
                <div>
                  <label className="label">Brand / OEM Manufacturer</label>
                  <input
                    type="text"
                    className="input"
                    value={singleForm.brand}
                    onChange={(e) => setSingleForm({ ...singleForm, brand: e.target.value })}
                    required
                  />
                </div>
                <div>
                  <label className="label">SKU / MPN</label>
                  <input
                    type="text"
                    className="input"
                    value={singleForm.sku}
                    onChange={(e) => setSingleForm({ ...singleForm, sku: e.target.value })}
                    required
                  />
                </div>
              </div>

              <div>
                <label className="label">Category Domain</label>
                <input
                  type="text"
                  className="input"
                  value={singleForm.category}
                  onChange={(e) => setSingleForm({ ...singleForm, category: e.target.value })}
                />
              </div>

              <div>
                <label className="label">Raw Unstructured Specs / Technical Datasheet Notes</label>
                <textarea
                  className="textarea"
                  rows={4}
                  value={singleForm.raw_specs}
                  onChange={(e) => setSingleForm({ ...singleForm, raw_specs: e.target.value })}
                  required
                />
              </div>

              <button
                type="submit"
                disabled={isEnrichingSingle}
                className="btn btn-primary"
                style={{ marginTop: '8px' }}
              >
                <Sparkles size={15} />
                <span>{isEnrichingSingle ? 'Enriching with AI Engine...' : 'Enrich & Add to Golden Master'}</span>
              </button>
            </form>
          </div>

          {/* Enriched Result Card with Quality Graph */}
          <div className="card">
            <div className="card-title">
              <CheckCircle2 size={16} color="var(--success)" />
              <span>Enrichment Preview & Spec Graphs</span>
            </div>
            <div className="card-subtitle">
              Normalized attributes, quality scores, and UNSPSC classification
            </div>

            {enrichedResult ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                <div
                  style={{
                    padding: '12px',
                    background: 'var(--bg-surface)',
                    border: '1px solid var(--border-subtle)',
                    borderRadius: 'var(--radius-sm)',
                  }}
                >
                  <div style={{ fontSize: '14px', fontWeight: '600', color: '#ffffff' }}>
                    {enrichedResult.title}
                  </div>
                  <div style={{ display: 'flex', gap: '8px', marginTop: '6px' }}>
                    <span className="badge badge-primary">{enrichedResult.brand}</span>
                    <span className="badge badge-indigo">UNSPSC: {enrichedResult.taxonomy.unspsc_code || 'N/A'}</span>
                    <span className="badge badge-success">Health: {Math.round(enrichedResult.health_score * 100)}%</span>
                  </div>
                </div>

                {/* Quality Score Meter */}
                <div style={{ display: 'flex', justifyContent: 'space-around', padding: '8px 0' }}>
                  <GaugeMeter
                    value={Math.round(enrichedResult.health_score * 100)}
                    title="Overall Health"
                    size={95}
                    color="var(--success)"
                  />
                  <GaugeMeter
                    value={Math.round(enrichedResult.completeness_score * 100)}
                    title="Completeness"
                    size={95}
                    color="var(--primary)"
                  />
                  <GaugeMeter
                    value={Math.round(enrichedResult.accuracy_score * 100)}
                    title="Accuracy"
                    size={95}
                    color="var(--indigo)"
                  />
                </div>

                <div>
                  <div style={{ fontSize: '12px', fontWeight: '600', color: 'var(--text-muted)', marginBottom: '6px' }}>
                    Extracted Normalized Specs ({Object.keys(enrichedResult.attributes).length})
                  </div>
                  <div style={{ maxHeight: '130px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '4px' }}>
                    {Object.entries(enrichedResult.attributes).map(([key, attr]) => (
                      <div
                        key={key}
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          padding: '5px 8px',
                          background: 'var(--bg-surface)',
                          borderRadius: 'var(--radius-sm)',
                          fontSize: '12px',
                        }}
                      >
                        <span style={{ color: 'var(--text-dim)' }}>{key}:</span>
                        <span style={{ fontWeight: '500', color: 'var(--text-main)' }}>
                          {attr.normalized_value || String(attr.value)} {attr.unit || ''}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              <div
                style={{
                  height: '260px',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: 'var(--text-dim)',
                  fontSize: '13px',
                  textAlign: 'center',
                  padding: '20px',
                }}
              >
                <Cpu size={32} style={{ marginBottom: '12px', opacity: 0.4 }} />
                <span>Submit product specs to generate validated Golden Records and quality graphs.</span>
              </div>
            )}
          </div>
        </div>
      )}

      {/* 3. BATCH & SYNTHETIC */}
      {activeSubTab === 'batch' && (
        <div className="grid-2">
          <div className="card">
            <div className="card-title">
              <Database size={16} color="var(--primary)" />
              <span>Synthetic B2B Catalog Generator</span>
            </div>
            <div className="card-subtitle">
              Instantly generate enterprise-grade synthetic industrial SKUs with full specs and UNSPSC taxonomy
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div>
                <label className="label">Target Industrial Category</label>
                <select
                  className="select"
                  value={syntheticCategory}
                  onChange={(e) => setSyntheticCategory(e.target.value)}
                >
                  <option value="Industrial Pumps & Valves">Industrial Pumps & Valves</option>
                  <option value="Electrical & Power Distribution">Electrical & Power Distribution</option>
                  <option value="Test & Measurement Instruments">Test & Measurement Instruments</option>
                  <option value="HVAC & Thermal Systems">HVAC & Thermal Systems</option>
                  <option value="Pneumatics & Hydraulics">Pneumatics & Hydraulics</option>
                </select>
              </div>

              <div>
                <label className="label">Record Batch Count</label>
                <select
                  className="select"
                  value={syntheticCount}
                  onChange={(e) => setSyntheticCount(Number(e.target.value))}
                >
                  <option value={3}>3 Golden SKUs</option>
                  <option value={5}>5 Golden SKUs</option>
                  <option value={10}>10 Golden SKUs</option>
                  <option value={20}>20 Golden SKUs</option>
                </select>
              </div>

              <button
                onClick={handleGenerateSynthetic}
                disabled={isGeneratingSynthetic}
                className="btn btn-primary"
                style={{ marginTop: '8px' }}
              >
                <Sparkles size={15} />
                <span>{isGeneratingSynthetic ? 'Generating Synthetic SKUs...' : `Generate ${syntheticCount} Enriched SKUs`}</span>
              </button>

              {syntheticResultMsg && (
                <div
                  style={{
                    padding: '10px 14px',
                    background: 'var(--success-subtle)',
                    border: '1px solid rgba(16,185,129,0.3)',
                    borderRadius: 'var(--radius-sm)',
                    color: 'var(--success)',
                    fontSize: '12px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                  }}
                >
                  <CheckCircle2 size={15} />
                  <span>{syntheticResultMsg}</span>
                </div>
              )}
            </div>
          </div>

          <div className="card">
            <div className="card-title">
              <UploadCloud size={16} color="var(--indigo)" />
              <span>Enterprise Catalog File Upload</span>
            </div>
            <div className="card-subtitle">
              Upload raw product catalogs (CSV/JSON/PDF) to automatically apply normalization rules
            </div>

            <FileUploadZone
              onFileParsed={(content) => {
                setTransformerText(content);
                setActiveSubTab('transformer');
              }}
              title="Upload Batch Catalog File"
              subtitle="Drop CSV, Excel, or JSON supplier catalogue feeds"
            />
          </div>
        </div>
      )}

      {/* 4. OCR SPEC EXTRACTOR */}
      {activeSubTab === 'ocr' && (
        <div className="grid-2">
          <div className="card">
            <div className="card-title">
              <ScanLine size={16} color="var(--primary)" />
              <span>Visual Datasheet & Drawing OCR</span>
            </div>
            <div className="card-subtitle">
              Optical spec extraction from engineering cutsheets & drawings
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <FileUploadZone
                acceptedFormats=".pdf,.png,.jpg,.jpeg"
                onFileParsed={(content) => setOcrText(content)}
                title="Drop PDF Datasheet or Nameplate Image"
                subtitle="High-precision OCR spec extraction pipeline"
              />

              <div>
                <label className="label">OCR Raw Stream</label>
                <textarea
                  className="textarea"
                  rows={6}
                  value={ocrText}
                  onChange={(e) => setOcrText(e.target.value)}
                />
              </div>

              <button
                onClick={handleOcrExtract}
                disabled={isOcrProcessing}
                className="btn btn-primary"
              >
                <ScanLine size={14} />
                <span>{isOcrProcessing ? 'Extracting Optical Specs...' : 'Extract & Generate Structured Schema'}</span>
              </button>
            </div>
          </div>

          <div className="card">
            <div className="card-title">
              <Sparkles size={16} color="var(--indigo)" />
              <span>OCR Pipeline Features</span>
            </div>
            <div className="card-subtitle">
              Automated multi-modal parsing capabilities
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <div style={{ padding: '10px 12px', background: 'var(--bg-surface)', borderRadius: 'var(--radius-sm)' }}>
                <div style={{ fontSize: '13px', fontWeight: '600', color: 'var(--primary)' }}>
                  1. Dimension & Tolerance Parsing
                </div>
                <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                  Detects metric and imperial engineering tolerances (mm, in, AWG, PSI, bar)
                </div>
              </div>

              <div style={{ padding: '10px 12px', background: 'var(--bg-surface)', borderRadius: 'var(--radius-sm)' }}>
                <div style={{ fontSize: '13px', fontWeight: '600', color: 'var(--success)' }}>
                  2. Regulatory Standards Matching
                </div>
                <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                  Extracts UL, CSA, IEC/EN, CE, RoHS, and OSHA compliance statements
                </div>
              </div>

              <div style={{ padding: '10px 12px', background: 'var(--bg-surface)', borderRadius: 'var(--radius-sm)' }}>
                <div style={{ fontSize: '13px', fontWeight: '600', color: 'var(--indigo)' }}>
                  3. Direct Golden Record Syndication
                </div>
                <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                  Pushes extracted specs directly into Master MDM catalog with UNSPSC taxonomy
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
