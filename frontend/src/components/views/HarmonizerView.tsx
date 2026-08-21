'use client';

import React, { useState, useEffect } from 'react';
import { api } from '../../services/api';
import { CrossReferenceItem, UnitConversionResponse, PunchoutGenerateResponse, ComplianceAuditItem, EnrichedProduct } from '../../types';
import {
  GitCompare,
  ArrowRightLeft,
  ShoppingCart,
  ShieldCheck,
  Search,
  Plus,
  Copy,
  CheckCircle2,
  AlertCircle,
  Zap,
} from 'lucide-react';

interface HarmonizerViewProps {
  products: EnrichedProduct[];
}

export const HarmonizerView: React.FC<HarmonizerViewProps> = ({ products }) => {
  const [activeTab, setActiveTab] = useState<'cross_ref' | 'unit_conv' | 'punchout' | 'compliance'>('cross_ref');

  // Cross References
  const [crossRefs, setCrossRefs] = useState<CrossReferenceItem[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [isLoadingCrossRefs, setIsLoadingCrossRefs] = useState(false);

  // Unit Converter
  const [category, setCategory] = useState('Pressure');
  const [inputValue, setInputValue] = useState(100);
  const [fromUnit, setFromUnit] = useState('PSI');
  const [toUnit, setToUnit] = useState('bar');
  const [conversionResult, setConversionResult] = useState<UnitConversionResponse | null>(null);
  const [isConverting, setIsConverting] = useState(false);

  // PunchOut Cart Builder
  const [protocol, setProtocol] = useState('cXML');
  const [erpTarget, setErpTarget] = useState('SAP Ariba');
  const [customerTier, setCustomerTier] = useState('Enterprise Tier A (15% Rebate)');
  const [selectedProductIds, setSelectedProductIds] = useState<string[]>([]);
  const [punchoutResult, setPunchoutResult] = useState<PunchoutGenerateResponse | null>(null);
  const [isGeneratingPunchout, setIsGeneratingPunchout] = useState(false);

  // Compliance Audit
  const [complianceItems, setComplianceItems] = useState<ComplianceAuditItem[]>([]);
  const [isLoadingCompliance, setIsLoadingCompliance] = useState(false);

  useEffect(() => {
    loadCrossRefs();
  }, []);

  const loadCrossRefs = async (q?: string) => {
    setIsLoadingCrossRefs(true);
    try {
      const data = await api.getB2BCrossReferences(q);
      setCrossRefs(data);
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoadingCrossRefs(false);
    }
  };

  const loadCompliance = async () => {
    setIsLoadingCompliance(true);
    try {
      const data = await api.getB2BComplianceAudit();
      setComplianceItems(data);
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoadingCompliance(false);
    }
  };

  const handleConvertUnit = async () => {
    setIsConverting(true);
    try {
      const res = await api.normalizeSpecUnit({
        category,
        input_value: inputValue,
        from_unit: fromUnit,
        to_unit: toUnit,
      });
      setConversionResult(res);
    } catch (err: any) {
      alert(err.message || 'Unit conversion failed');
    } finally {
      setIsConverting(false);
    }
  };

  const handleGeneratePunchout = async () => {
    setIsGeneratingPunchout(true);
    try {
      const pIds = selectedProductIds.length > 0 ? selectedProductIds : products.slice(0, 2).map((p) => p.id);
      const quantities: Record<string, number> = {};
      pIds.forEach((id) => (quantities[id] = 1));

      const res = await api.generatePunchoutCart({
        protocol,
        erp_target: erpTarget,
        customer_tier: customerTier,
        product_ids: pIds,
        quantities,
        currency: 'USD',
      });
      setPunchoutResult(res);
    } catch (err: any) {
      alert(err.message || 'Punchout generation failed');
    } finally {
      setIsGeneratingPunchout(false);
    }
  };

  const toggleSelectProduct = (id: string) => {
    setSelectedProductIds((prev) =>
      prev.includes(id) ? prev.filter((p) => p !== id) : [...prev, id]
    );
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
      {/* Sub Tabs */}
      <div style={{ display: 'flex', gap: '8px', borderBottom: '1px solid var(--border-card)', paddingBottom: '12px' }}>
        <button
          onClick={() => setActiveTab('cross_ref')}
          className={`btn ${activeTab === 'cross_ref' ? 'btn-primary' : 'btn-secondary'} btn-sm`}
        >
          <GitCompare size={14} />
          <span>OEM Cross-Reference & Interchange</span>
        </button>

        <button
          onClick={() => setActiveTab('unit_conv')}
          className={`btn ${activeTab === 'unit_conv' ? 'btn-primary' : 'btn-secondary'} btn-sm`}
        >
          <ArrowRightLeft size={14} />
          <span>Spec & Unit Standardizer</span>
        </button>

        <button
          onClick={() => setActiveTab('punchout')}
          className={`btn ${activeTab === 'punchout' ? 'btn-primary' : 'btn-secondary'} btn-sm`}
        >
          <ShoppingCart size={14} />
          <span>B2B PunchOut Cart (cXML / OCI)</span>
        </button>

        <button
          onClick={() => {
            setActiveTab('compliance');
            if (complianceItems.length === 0) loadCompliance();
          }}
          className={`btn ${activeTab === 'compliance' ? 'btn-primary' : 'btn-secondary'} btn-sm`}
        >
          <ShieldCheck size={14} />
          <span>Digital Shelf & Compliance Audit</span>
        </button>
      </div>

      {/* OEM CROSS REFERENCE */}
      {activeTab === 'cross_ref' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '12px',
              flexWrap: 'wrap',
            }}
          >
            <div style={{ position: 'relative', width: '320px' }}>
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
                placeholder="Search OEM brand or SKU..."
                className="input"
                style={{ paddingLeft: '34px' }}
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  loadCrossRefs(e.target.value);
                }}
              />
            </div>
            <div className="badge badge-primary">{crossRefs.length} Verified Cross-References</div>
          </div>

          <div className="table-wrapper">
            <table className="data-table">
              <thead>
                <tr>
                  <th>OEM Specification</th>
                  <th>Harmonized Interchange</th>
                  <th>Fit-Form-Function Score</th>
                  <th>Cost Delta</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {crossRefs.map((item) => (
                  <tr key={item.id}>
                    <td>
                      <div style={{ fontWeight: '600', color: '#ffffff' }}>
                        {item.oem_brand} - {item.oem_part_number}
                      </div>
                      <div style={{ fontSize: '11px', color: 'var(--text-dim)' }}>
                        {item.oem_description}
                      </div>
                    </td>
                    <td>
                      <div style={{ fontWeight: '600', color: 'var(--primary)' }}>
                        {item.interchange_brand} - {item.interchange_sku}
                      </div>
                      <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                        {item.interchange_type}
                      </div>
                    </td>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <span style={{ fontWeight: '600', color: 'var(--success)' }}>
                          {item.fit_form_function_score}%
                        </span>
                        <div
                          style={{
                            width: '60px',
                            height: '6px',
                            background: 'rgba(255,255,255,0.06)',
                            borderRadius: '3px',
                            overflow: 'hidden',
                          }}
                        >
                          <div
                            style={{
                              width: `${item.fit_form_function_score}%`,
                              height: '100%',
                              background: 'var(--success)',
                            }}
                          />
                        </div>
                      </div>
                    </td>
                    <td>
                      <span
                        className={`badge ${item.cost_delta_pct < 0 ? 'badge-success' : 'badge-neutral'}`}
                      >
                        {item.cost_delta_pct < 0 ? `${item.cost_delta_pct}% Savings` : `+${item.cost_delta_pct}%`}
                      </span>
                    </td>
                    <td>
                      <span className="badge badge-success">{item.availability_status}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* UNIT & SPEC CONVERTER */}
      {activeTab === 'unit_conv' && (
        <div className="grid-2">
          <div className="card">
            <div className="card-title">
              <ArrowRightLeft size={16} color="var(--primary)" />
              <span>B2B Engineering Spec Unit Normalizer</span>
            </div>
            <div className="card-subtitle">
              Convert non-standard imperial/metric units into UNSPSC attribute standard values
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div>
                <label className="label">Engineering Domain</label>
                <select
                  className="select"
                  value={category}
                  onChange={(e) => {
                    const val = e.target.value;
                    setCategory(val);
                    if (val === 'Pressure') { setFromUnit('PSI'); setToUnit('bar'); }
                    else if (val === 'Flow Rate') { setFromUnit('GPM'); setToUnit('m3/h'); }
                    else if (val === 'Power') { setFromUnit('HP'); setToUnit('kW'); }
                    else if (val === 'Temperature') { setFromUnit('F'); setToUnit('C'); }
                  }}
                >
                  <option value="Pressure">Pressure (PSI, bar, kPa, MPa)</option>
                  <option value="Flow Rate">Flow Rate (GPM, m3/h, L/min)</option>
                  <option value="Power">Power (HP, kW, W)</option>
                  <option value="Temperature">Temperature (°F, °C, K)</option>
                </select>
              </div>

              <div className="grid-3">
                <div>
                  <label className="label">Input Value</label>
                  <input
                    type="number"
                    className="input"
                    value={inputValue}
                    onChange={(e) => setInputValue(Number(e.target.value))}
                  />
                </div>
                <div>
                  <label className="label">From Unit</label>
                  <input
                    type="text"
                    className="input"
                    value={fromUnit}
                    onChange={(e) => setFromUnit(e.target.value)}
                  />
                </div>
                <div>
                  <label className="label">To Target Unit</label>
                  <input
                    type="text"
                    className="input"
                    value={toUnit}
                    onChange={(e) => setToUnit(e.target.value)}
                  />
                </div>
              </div>

              <button
                onClick={handleConvertUnit}
                disabled={isConverting}
                className="btn btn-primary"
              >
                <ArrowRightLeft size={14} />
                <span>{isConverting ? 'Normalizing...' : 'Execute Unit Conversion'}</span>
              </button>
            </div>
          </div>

          <div className="card">
            <div className="card-title">
              <CheckCircle2 size={16} color="var(--success)" />
              <span>Standardized Result</span>
            </div>
            <div className="card-subtitle">
              Format aligned with UNSPSC & ISO 8000 master catalog standards
            </div>

            {conversionResult ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                <div
                  style={{
                    padding: '16px',
                    background: 'var(--bg-surface)',
                    border: '1px solid var(--border-subtle)',
                    borderRadius: 'var(--radius-sm)',
                    textAlign: 'center',
                  }}
                >
                  <div style={{ fontSize: '11px', color: 'var(--text-dim)' }}>CONVERTED SPECIFICATION</div>
                  <div style={{ fontSize: '24px', fontWeight: '700', color: 'var(--primary)', margin: '8px 0' }}>
                    {conversionResult.formatted_result}
                  </div>
                  <span className="badge badge-success">
                    UNSPSC Standard: {conversionResult.standard_b2b_format}
                  </span>
                </div>

                <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                  Hint: {conversionResult.unspsc_attribute_hint}
                </div>
              </div>
            ) : (
              <div
                style={{
                  height: '180px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: 'var(--text-dim)',
                  fontSize: '13px',
                }}
              >
                Click execute to see normalized unit conversion.
              </div>
            )}
          </div>
        </div>
      )}

      {/* PUNCHOUT CART */}
      {activeTab === 'punchout' && (
        <div className="grid-2">
          <div className="card">
            <div className="card-title">
              <ShoppingCart size={16} color="var(--primary)" />
              <span>cXML / OCI PunchOut Cart Generator</span>
            </div>
            <div className="card-subtitle">
              Simulate ERP PunchOut cart response for SAP Ariba, Coupa, and Jaggaer
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div className="grid-2">
                <div>
                  <label className="label">Protocol</label>
                  <select
                    className="select"
                    value={protocol}
                    onChange={(e) => setProtocol(e.target.value)}
                  >
                    <option value="cXML">cXML (Commerce XML)</option>
                    <option value="OCI">OCI (Open Catalog Interface)</option>
                    <option value="JSON_REST">Enterprise B2B JSON</option>
                  </select>
                </div>
                <div>
                  <label className="label">ERP Gateway Target</label>
                  <select
                    className="select"
                    value={erpTarget}
                    onChange={(e) => setErpTarget(e.target.value)}
                  >
                    <option value="SAP Ariba">SAP Ariba</option>
                    <option value="Coupa Procurement">Coupa Procurement</option>
                    <option value="Jaggaer">Jaggaer Direct</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="label">Customer Contract Pricing Tier</label>
                <input
                  type="text"
                  className="input"
                  value={customerTier}
                  onChange={(e) => setCustomerTier(e.target.value)}
                />
              </div>

              <div>
                <label className="label">Select SKUs for Punchout Cart</label>
                <div
                  style={{
                    maxHeight: '140px',
                    overflowY: 'auto',
                    border: '1px solid var(--border-subtle)',
                    borderRadius: 'var(--radius-sm)',
                    padding: '8px',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '4px',
                  }}
                >
                  {products.map((p) => (
                    <label
                      key={p.id}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px',
                        fontSize: '12px',
                        cursor: 'pointer',
                        padding: '4px',
                        color: 'var(--text-main)',
                      }}
                    >
                      <input
                        type="checkbox"
                        checked={selectedProductIds.includes(p.id)}
                        onChange={() => toggleSelectProduct(p.id)}
                      />
                      <span>{p.sku} - {p.title.slice(0, 45)}...</span>
                    </label>
                  ))}
                </div>
              </div>

              <button
                onClick={handleGeneratePunchout}
                disabled={isGeneratingPunchout}
                className="btn btn-primary"
              >
                <Zap size={14} />
                <span>{isGeneratingPunchout ? 'Generating XML...' : 'Generate PunchOut Cart Response'}</span>
              </button>
            </div>
          </div>

          <div className="card">
            <div className="card-title">
              <Copy size={16} color="var(--indigo)" />
              <span>PunchOut Payload Output</span>
            </div>
            <div className="card-subtitle">
              cXML OrderMessage / OCI Return cart document
            </div>

            {punchoutResult ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <div style={{ display: 'flex', gap: '8px' }}>
                  <span className="badge badge-primary">{punchoutResult.protocol}</span>
                  <span className="badge badge-success">
                    Total: ${punchoutResult.total_amount.toFixed(2)} {punchoutResult.currency}
                  </span>
                  <span className="badge badge-indigo">
                    {punchoutResult.line_item_count} Items
                  </span>
                </div>

                <div
                  style={{
                    background: 'var(--bg-input)',
                    padding: '12px',
                    borderRadius: 'var(--radius-sm)',
                    border: '1px solid var(--border-subtle)',
                    maxHeight: '300px',
                    overflowY: 'auto',
                  }}
                >
                  <pre
                    style={{
                      fontFamily: 'var(--font-mono)',
                      fontSize: '11px',
                      color: '#67e8f9',
                      margin: 0,
                      whiteSpace: 'pre-wrap',
                    }}
                  >
                    {punchoutResult.payload_content}
                  </pre>
                </div>
              </div>
            ) : (
              <div
                style={{
                  height: '240px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: 'var(--text-dim)',
                  fontSize: '13px',
                }}
              >
                Generate punchout cart to view cXML payload.
              </div>
            )}
          </div>
        </div>
      )}

      {/* COMPLIANCE AUDIT */}
      {activeTab === 'compliance' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <div style={{ fontSize: '14px', fontWeight: '600', color: '#ffffff' }}>
                Digital Shelf Compliance Audit
              </div>
              <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                3-Tier validation: Core Specs, Engineering Attributes, RoHS/REACH & OSHA SDS
              </div>
            </div>
            <button onClick={loadCompliance} className="btn btn-secondary btn-sm">
              Refresh Audit
            </button>
          </div>

          <div className="table-wrapper">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Product SKU & Brand</th>
                  <th>Core Status</th>
                  <th>Tech Specs</th>
                  <th>Regulatory</th>
                  <th>RoHS / REACH</th>
                  <th>Digital Shelf Score</th>
                </tr>
              </thead>
              <tbody>
                {complianceItems.map((item) => (
                  <tr key={item.product_id}>
                    <td>
                      <div style={{ fontWeight: '600', color: '#ffffff' }}>{item.sku}</div>
                      <div style={{ fontSize: '11px', color: 'var(--text-dim)' }}>{item.brand}</div>
                    </td>
                    <td>
                      <span className={`badge ${item.tier1_core_status === 'PASS' ? 'badge-success' : 'badge-warning'}`}>
                        {item.tier1_core_status}
                      </span>
                    </td>
                    <td>
                      <span className={`badge ${item.tier2_specs_status === 'PASS' ? 'badge-success' : 'badge-warning'}`}>
                        {item.tier2_specs_status}
                      </span>
                    </td>
                    <td>
                      <span className={`badge ${item.tier3_regulatory_status === 'PASS' ? 'badge-success' : 'badge-warning'}`}>
                        {item.tier3_regulatory_status}
                      </span>
                    </td>
                    <td>
                      <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                        {item.rohs_status} | {item.reach_svhc_status}
                      </div>
                    </td>
                    <td>
                      <span style={{ fontWeight: '700', color: 'var(--primary)' }}>
                        {item.digital_shelf_readiness_score}%
                      </span>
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
