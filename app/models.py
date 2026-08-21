from typing import Dict, List, Optional, Any
from pydantic import BaseModel, Field
from datetime import datetime

class RawProductInput(BaseModel):
    sku: Optional[str] = None
    raw_title: str
    brand: Optional[str] = None
    raw_description: Optional[str] = None
    raw_specs: Optional[Dict[str, Any]] = None
    category_hint: Optional[str] = None
    source_urls: Optional[List[str]] = None
    supplier_notes: Optional[str] = None

class AttributeField(BaseModel):
    name: str
    value: Any
    normalized_value: Optional[str] = None
    unit: Optional[str] = None
    confidence: float = Field(ge=0.0, le=1.0)
    source_type: str = "ai_inferred"  # "exact_match", "scraped_spec", "ai_inferred", "rule_normalized", "supplier_doc"
    provenance_snippet: Optional[str] = None
    reasoning: Optional[str] = None
    is_valid: bool = True

class TaxonomyInfo(BaseModel):
    primary_category: str
    sub_category: Optional[str] = None
    category_path: str
    unspsc_code: Optional[str] = None
    eclass_code: Optional[str] = None
    confidence: float = 0.95

class SEOData(BaseModel):
    meta_title: str
    meta_description: str
    keywords: List[str] = []
    slug: str

class ValidationIssue(BaseModel):
    field: str
    issue_type: str  # "missing_required", "unit_mismatch", "value_out_of_range", "low_confidence", "format_inconsistency"
    severity: str    # "error", "warning", "info"
    message: str
    suggested_fix: Optional[str] = None

class EnrichedProduct(BaseModel):
    id: str
    sku: str
    title: str
    original_title: str
    brand: str
    taxonomy: TaxonomyInfo
    attributes: Dict[str, AttributeField] = {}
    bullet_points: List[str] = []
    rich_description: str
    seo: SEOData
    health_score: int = Field(ge=0, le=100)
    completeness_score: int = Field(ge=0, le=100)
    accuracy_score: int = Field(ge=0, le=100)
    validation_issues: List[ValidationIssue] = []
    commerce_ready: bool = False
    created_at: str = Field(default_factory=lambda: datetime.utcnow().isoformat())
    updated_at: str = Field(default_factory=lambda: datetime.utcnow().isoformat())

class CatalogMetrics(BaseModel):
    total_products: int
    commerce_ready_count: int
    pending_review_count: int
    avg_health_score: float
    avg_completeness: float
    avg_accuracy: float
    high_confidence_fields_pct: float
    category_breakdown: Dict[str, int]
    common_validation_issues: Dict[str, int]

class BatchProcessRequest(BaseModel):
    products: List[RawProductInput]
    auto_normalize_units: bool = True
    generate_seo: bool = True
    confidence_threshold: float = 0.70

class BatchProcessResponse(BaseModel):
    total_submitted: int
    successful_enriched: int
    enriched_products: List[EnrichedProduct]
    summary_metrics: CatalogMetrics

class DigitalTwinTelemetry(BaseModel):
    rpm: float
    temperature_c: float
    vibration_g: float
    pressure_psi: float
    efficiency_pct: float
    status: str # "OPTIMAL", "WARNING", "MAINTENANCE_REQUIRED"

class MeshLayer(BaseModel):
    layer_id: str
    name: str
    geometry_type: str # "cylinder", "box", "torus", "cone", "sphere", "lathe"
    color: str
    opacity: float = 1.0
    wireframe: bool = False
    offset_x: float = 0.0
    offset_y: float = 0.0
    offset_z: float = 0.0
    explode_vector: List[float] = [0.0, 1.0, 0.0]
    description: str

class DigitalTwinSpec(BaseModel):
    product_id: str
    sku: str
    model_name: str
    category: str
    cad_reference: str
    dimensions_mm: Dict[str, float]
    materials: List[str]
    layers: List[MeshLayer]
    telemetry: DigitalTwinTelemetry
    stress_points: List[Dict[str, Any]]
    engineering_notes: List[str]

class AnomalyFixRequest(BaseModel):
    product_id: str
    anomaly_type: str

class AnomalyFixResponse(BaseModel):
    success: bool
    product_id: str
    message: str
    updated_product: Optional[EnrichedProduct] = None

class SyntheticDataRequest(BaseModel):
    count: int = 5
    category: Optional[str] = "Industrial Pumps & Valves"

