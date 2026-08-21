export interface AttributeField {
  name: string;
  value: any;
  normalized_value?: string;
  unit?: string;
  confidence: number;
  source_type: string;
  provenance_snippet?: string;
  reasoning?: string;
  is_valid: boolean;
}

export interface TaxonomyInfo {
  primary_category: string;
  sub_category?: string;
  category_path: string;
  unspsc_code?: string;
  eclass_code?: string;
  confidence: number;
}

export interface SEOData {
  meta_title: string;
  meta_description: string;
  keywords: string[];
  slug: string;
}

export interface ValidationIssue {
  field: string;
  issue_type: string;
  severity: 'error' | 'warning' | 'info';
  message: string;
  suggested_fix?: string;
}

export interface EnrichedProduct {
  id: string;
  sku: string;
  title: string;
  original_title: string;
  brand: string;
  taxonomy: TaxonomyInfo;
  attributes: Record<string, AttributeField>;
  bullet_points: string[];
  rich_description: string;
  seo: SEOData;
  health_score: number;
  completeness_score: number;
  accuracy_score: number;
  validation_issues: ValidationIssue[];
  commerce_ready: boolean;
  created_at: string;
  updated_at: string;
}

export interface CatalogMetrics {
  total_products: number;
  commerce_ready_count: number;
  pending_review_count: number;
  avg_health_score: number;
  avg_completeness: number;
  avg_accuracy: number;
  high_confidence_fields_pct: number;
  category_breakdown: Record<string, number>;
  common_validation_issues: Record<string, number>;
}

export interface ProvenanceTrace {
  field: string;
  extracted_value: any;
  confidence: number;
  source_snippet: string;
  reasoning: string;
  validation_status: 'valid' | 'warning' | 'inferred';
}

export interface ValidationSummary {
  completeness_score: number;
  accuracy_score: number;
  fields_extracted: number;
  fields_total: number;
  validation_checks_passed: number;
  validation_checks_total: number;
  warnings: string[];
}

export interface StructuredTransformResponse {
  transaction_id: string;
  timestamp: string;
  schema_type: string;
  structured_data: Record<string, any>;
  validation_summary: ValidationSummary;
  provenance_map: Record<string, ProvenanceTrace>;
  suggested_tags: string[];
  processing_time_ms: number;
}

export interface SimilarityResult {
  product_a_id: string;
  product_a_title: string;
  product_b_id: string;
  product_b_title: string;
  similarity_score: number;
  duplicate_risk: 'HIGH' | 'MEDIUM' | 'LOW';
  matching_attributes: string[];
  conflicting_attributes: string[];
}

export interface AnomalyFlag {
  product_id: string;
  sku: string;
  title: string;
  severity: 'CRITICAL' | 'WARNING' | 'INFO';
  anomaly_type: string;
  detected_value: any;
  expected_range_or_rule: string;
  ai_recommendation: string;
}

export interface User {
  id: string;
  email: string;
  name: string;
  role: string;
  api_quota_remaining: number;
}

export interface CrossReferenceItem {
  id: string;
  oem_brand: string;
  oem_part_number: string;
  oem_description: string;
  interchange_brand: string;
  interchange_sku: string;
  interchange_description: string;
  interchange_type: 'Direct Fit Replacement' | 'Functional Alternative' | 'Superseded Model' | 'Competitor Crossover';
  fit_form_function_score: number;
  spec_comparison: Record<string, { oem: string; interchange: string; match: string }>;
  engineering_notes: string;
  cost_delta_pct: number;
  availability_status: string;
}

export interface UnitConversionRequest {
  category: string;
  input_value: number;
  from_unit: string;
  to_unit: string;
}

export interface UnitConversionResponse {
  input_value: number;
  from_unit: string;
  to_unit: string;
  converted_value: number;
  formatted_result: string;
  standard_b2b_format: string;
  unspsc_attribute_hint: string;
}

export interface PunchoutGenerateRequest {
  protocol: string;
  erp_target: string;
  customer_tier: string;
  product_ids: string[];
  quantities: Record<string, number>;
  buyer_cookie?: string;
  currency: string;
}

export interface PunchoutGenerateResponse {
  protocol: string;
  erp_target: string;
  total_amount: number;
  currency: string;
  line_item_count: number;
  payload_content: string;
  mime_type: string;
  created_at: string;
}

export interface ComplianceAuditItem {
  product_id: string;
  sku: string;
  title: string;
  brand: string;
  tier1_core_status: 'PASS' | 'WARNING' | 'FAIL';
  tier2_specs_status: 'PASS' | 'WARNING' | 'FAIL';
  tier3_regulatory_status: 'PASS' | 'WARNING' | 'FAIL';
  digital_shelf_readiness_score: number;
  rohs_status: string;
  reach_svhc_status: string;
  prop65_warning: string;
  osha_sds_required: boolean;
  sds_sheet_attached: boolean;
  country_of_origin: string;
  action_items: string[];
}

// LightGBM Prediction Interfaces
export interface PredictionRequest {
  task_type: 'readiness' | 'demand_forecast' | 'return_risk' | 'price_optimizer';
  title: string;
  brand_tier: 'Tier 1 Global OEM' | 'Tier 2 Enterprise' | 'Standard / Generic';
  category: string;
  price: number;
  spec_count: number;
  warranty_years: number;
  has_certifications: boolean;
  lead_time_days: number;
  stock_level: number;
  description_length: number;
}

export interface FeatureImpact {
  feature_name: string;
  impact_direction: 'POSITIVE' | 'NEGATIVE';
  impact_value: number;
  explanation: string;
}

export interface PredictionResponse {
  task_type: string;
  model_name: string;
  prediction_value: number;
  prediction_label: string;
  confidence_score: number;
  inference_time_ms: number;
  feature_importances: Record<string, number>;
  shap_impacts: FeatureImpact[];
  recommendations: string[];
  model_metrics: {
    algorithm: string;
    boosting_type: string;
    num_trees: number;
    max_depth: number;
    num_leaves: number;
    objective: string;
    r2_score: number;
    rmse: number;
  };
}

export interface BatchPredictionItem {
  sku: string;
  title: string;
  brand: string;
  predicted_readiness_score: number;
  predicted_readiness_label: string;
  predicted_monthly_demand: number;
  confidence: number;
  inference_ms: number;
}

// AI Copilot Types
export interface CopilotQueryRequest {
  query: string;
  context?: Record<string, any>;
}

export interface CopilotQueryResponse {
  query: string;
  response_markdown: string;
  action_executed?: string;
  suggested_actions: Array<{ label: string; tab?: string; action?: string; query?: string }>;
  confidence: number;
  intent: string;
}

// UniHack 2026 Hackathon Types
export interface HackathonChallenge {
  id: string;
  title: string;
  domain: string;
  difficulty: 'Intermediate' | 'Advanced' | 'Elite';
  description: string;
  target_kpi: string;
  evaluation_criteria: string[];
  sample_input: Record<string, any>;
  ground_truth: Record<string, any>;
}

export interface BenchmarkScore {
  submission_name: string;
  accuracy_score: number;
  completeness_score: number;
  unspsc_precision_pct: number;
  unit_normalization_score: number;
  throughput_items_per_sec: number;
  avg_latency_ms: number;
  overall_grade: string;
  breakdown_notes: string[];
}

export interface EvaluateSubmissionRequest {
  challenge_id: string;
  model_name?: string;
  custom_input_text?: string;
  strict_tolerance?: boolean;
}

export interface EvaluateSubmissionResponse {
  challenge_id: string;
  model_name: string;
  execution_time_ms: number;
  accuracy_pct: number;
  completeness_pct: number;
  unspsc_match: boolean;
  detected_specs: Record<string, any>;
  ground_truth_specs: Record<string, any>;
  matched_fields_count: number;
  total_expected_fields: number;
  benchmark_comparison: Record<string, string>;
  ai_feedback: string;
  evaluated_at: string;
}

// Real-time Event Stream / Telemetry
export interface PlatformEvent {
  id: string;
  timestamp: string;
  event_type: string;
  severity: 'INFO' | 'SUCCESS' | 'WARNING' | 'ERROR' | 'SECURITY';
  source: string;
  title: string;
  description: string;
  metadata?: Record<string, any>;
}

// 3D Digital Twin Specification
export interface DigitalTwinSpec {
  product_id: string;
  sku: string;
  title: string;
  part_type: string;
  mesh_geometry_type: string;
  dimensions_mm: {
    length: number;
    width: number;
    height: number;
    diameter?: number;
    port_size_mm?: number;
  };
  material: string;
  color_hex: string;
  thermal_rating_c: number;
  pressure_rating_bar: number;
  exploded_components: Array<{
    name: string;
    material: string;
    offset_z: number;
    color: string;
  }>;
  stress_hotspots: Array<{
    location: string;
    intensity: number;
    description: string;
  }>;
}

