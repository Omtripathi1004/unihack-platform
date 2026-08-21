import os
from typing import Optional, List, Dict, Any
from fastapi import FastAPI, HTTPException, Response, Header, Query
from fastapi.staticfiles import StaticFiles
from fastapi.responses import HTMLResponse, PlainTextResponse, FileResponse
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

from app.models import (
    RawProductInput, EnrichedProduct, CatalogMetrics,
    BatchProcessRequest, BatchProcessResponse,
    DigitalTwinSpec, AnomalyFixRequest, AnomalyFixResponse,
    SyntheticDataRequest
)
from app.services.enrichment_engine import EnrichmentEngine
from app.services.storage import CatalogStorage
from app.services.exporter import CommerceExporter
from app.services.extractor import SpecExtractor
from app.services.structured_transformer import (
    StructuredTransformerService,
    StructuredTransformRequest,
    StructuredTransformResponse
)
from app.services.intelligence_engine import (
    IntelligenceEngine,
    SimilarityResult,
    AnomalyFlag,
    WebhookPayload,
    KnowledgeGraphData
)
from app.services.b2b_engine import (
    B2BMasterEngine,
    CrossReferenceItem,
    UnitConversionRequest,
    UnitConversionResponse,
    PunchoutGenerateRequest,
    PunchoutGenerateResponse,
    ComplianceAuditItem
)
from app.auth import AuthService, LoginRequest, RegisterRequest, AuthResponse, User
from app.services.predictive_engine import (
    LightGBMPredictionEngine,
    PredictionRequest,
    PredictionResponse
)
from app.services.copilot_engine import (
    AICopilotEngine,
    CopilotQueryRequest,
    CopilotQueryResponse
)
from app.services.hackathon_engine import (
    UniHackEngine,
    HackathonChallenge,
    BenchmarkScore,
    EvaluateSubmissionRequest,
    EvaluateSubmissionResponse
)
from app.services.event_bus import (
    EventBusService,
    PlatformEvent
)

# Initialize Storage & Seeds
CatalogStorage.initialize_seeds()
EventBusService.initialize_seeds()

app = FastAPI(
    title="OmniData Enterprise Master MDM - B2B Catalog Intelligence Platform",
    description="Enterprise B2B Master Data Management, Spec Normalization, OEM Cross-Referencing & Digital Shelf Governance",
    version="3.5.0"
)

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Health / Root Status
@app.get("/", response_class=HTMLResponse)
async def serve_root():
    return HTMLResponse(content="""
    <!DOCTYPE html>
    <html>
      <head>
        <title>OmniData MDM Backend</title>
        <style>
          body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; background: #090c10; color: #f3f4f6; display: flex; align-items: center; justify-content: center; height: 100vh; margin: 0; }
          .card { background: #131923; padding: 32px; border-radius: 12px; border: 1px solid rgba(255,255,255,0.08); max-width: 540px; text-align: center; }
          h2 { color: #38bdf8; margin-top: 0; }
          p { color: #9ca3af; line-height: 1.6; }
          a { color: #38bdf8; text-decoration: none; font-weight: 500; }
          .badge { display: inline-block; background: rgba(56,189,248,0.15); color: #38bdf8; padding: 4px 12px; border-radius: 9999px; font-size: 12px; font-weight: 600; margin-bottom: 16px; }
        </style>
      </head>
      <body>
        <div class="card">
          <div class="badge">API Engine Active</div>
          <h2>OmniData Master MDM Engine</h2>
          <p>The enterprise catalog & intelligence backend is running on <code>http://127.0.0.1:8000</code>.</p>
          <p>Access the Next.js Frontend UI at <a href="http://localhost:3000" target="_blank">http://localhost:3000</a> or inspect the <a href="/docs" target="_blank">Swagger API Documentation</a>.</p>
        </div>
      </body>
    </html>
    """)


# ==================== AUTHENTICATION ROUTES ====================

@app.post("/api/auth/login", response_model=AuthResponse)
async def login(req: LoginRequest):
    auth_resp = AuthService.login(req)
    if not auth_resp:
        raise HTTPException(status_code=401, detail="Invalid credentials. Use demo accounts (e.g. admin@omnicatalog.ai / admin123)")
    return auth_resp

@app.post("/api/auth/register", response_model=AuthResponse)
async def register(req: RegisterRequest):
    if not req.email or not req.password or not req.name:
        raise HTTPException(status_code=400, detail="Missing required registration fields.")
    return AuthService.register(req)

@app.get("/api/auth/me", response_model=User)
async def get_current_user(authorization: Optional[str] = Header(None)):
    token = None
    if authorization and authorization.startswith("Bearer "):
        token = authorization.split(" ")[1]
    user = AuthService.get_current_user(token)
    if not user:
        raise HTTPException(status_code=401, detail="User session not found")
    return user

@app.get("/api/auth/activity")
async def get_activity():
    return {"activity": AuthService.get_activity_logs()}

# ==================== UNIVERSAL STRUCTURED DATA ENGINE ====================

@app.post("/api/transform/structured", response_model=StructuredTransformResponse)
async def transform_structured_data(req: StructuredTransformRequest):
    if not req.input_text or not req.input_text.strip():
        raise HTTPException(status_code=400, detail="Input text cannot be empty.")
    return StructuredTransformerService.transform(req)

@app.get("/api/schemas")
async def get_available_schemas():
    return {
        "schemas": [
            {"id": "product", "name": "E-Commerce & Industrial Catalog", "icon": "⚡", "description": "Extracts title, brand, SKU, engineering specs, UNSPSC taxonomy, and commerce readiness."},
            {"id": "invoice", "name": "Procurement Invoice & Receipt", "icon": "🧾", "description": "Extracts invoice #, vendor, date, line items, taxes, currency, and payment terms."},
            {"id": "lead_crm", "name": "B2B Sales Lead & CRM Contact", "icon": "💼", "description": "Extracts contact name, email, phone, company, role, budget range, and intent."},
            {"id": "medical_device", "name": "Medical & Scientific Device Spec", "icon": "🔬", "description": "Extracts regulatory classifications (FDA/CE), tolerances, UDI, and clinical specs."},
            {"id": "custom", "name": "Custom Dynamic Prompt Schema", "icon": "⚙️", "description": "Extracts arbitrary key-value pairs based on your custom prompt instructions."}
        ]
    }

# ==================== LIGHTGBM PREDICTIVE INTELLIGENCE ENGINE ====================

@app.post("/api/predict/single", response_model=PredictionResponse)
async def predict_single_sku(req: PredictionRequest):
    return LightGBMPredictionEngine.predict(req)

@app.get("/api/predict/batch-catalog")
async def predict_batch_catalog():
    products = CatalogStorage.get_all()
    return {"predictions": LightGBMPredictionEngine.predict_catalog_batch(products)}

@app.get("/api/predict/model-info")
async def get_model_info():
    return {
        "model_framework": "LightGBM Gradient Boosting Framework (LGBMRegressor / GBDT)",
        "version": "4.7.0",
        "supported_tasks": [
            {"id": "readiness", "name": "Commerce Readiness & Quality Score", "type": "Regression / Score (0.0-1.0)"},
            {"id": "demand_forecast", "name": "B2B Market Velocity & Monthly Demand", "type": "Regression (Units/Month)"},
            {"id": "return_risk", "name": "Defect & Return Probability Risk", "type": "Risk Probability (%)"},
            {"id": "price_optimizer", "name": "Dynamic Price Recommendation & Margin Lift", "type": "Optimal Target Price ($)"}
        ],
        "hyperparameters": {
            "boosting_type": "gbdt",
            "num_leaves": 15,
            "learning_rate": 0.08,
            "n_estimators": 50,
            "subsample": 0.85,
            "colsample_bytree": 0.85
        }
    }

# ==================== ADVANCED AI INTELLIGENCE LAYER ====================

@app.get("/api/intelligence/duplicates", response_model=List[SimilarityResult])
async def get_duplicate_analysis():
    return IntelligenceEngine.compute_catalog_similarity()

@app.get("/api/intelligence/anomalies", response_model=List[AnomalyFlag])
async def get_catalog_anomalies():
    return IntelligenceEngine.detect_catalog_anomalies()

@app.get("/api/intelligence/graph", response_model=KnowledgeGraphData)
async def get_3d_knowledge_graph():
    return IntelligenceEngine.generate_3d_knowledge_graph()

@app.post("/api/intelligence/webhook-dispatch")
async def dispatch_webhook(payload: WebhookPayload):
    return IntelligenceEngine.dispatch_webhook_event(payload)

# ==================== 3D DIGITAL TWIN & SPATIAL INTELLIGENCE ====================

@app.get("/api/3d/digital-twin/{product_id}", response_model=DigitalTwinSpec)
async def get_digital_twin_spec(product_id: str):
    return IntelligenceEngine.generate_digital_twin(product_id)

@app.get("/api/intelligence/clusters")
async def get_3d_clusters():
    return IntelligenceEngine.compute_3d_clusters()

@app.post("/api/intelligence/fix-anomaly", response_model=AnomalyFixResponse)
async def fix_anomaly(req: AnomalyFixRequest):
    return IntelligenceEngine.auto_fix_anomaly(req.product_id, req.anomaly_type)

@app.get("/api/intelligence/search")
async def search_catalog(q: str = Query(..., min_length=1)):
    return {"query": q, "results": IntelligenceEngine.semantic_search(q)}

@app.post("/api/tools/generate-synthetic", response_model=List[EnrichedProduct])
async def generate_synthetic_data(req: SyntheticDataRequest):
    return IntelligenceEngine.generate_synthetic_products(count=req.count, category=req.category or "Industrial Pumps & Valves")

# ==================== CATALOG & METRICS ROUTES ====================

@app.get("/api/metrics", response_model=CatalogMetrics)
async def get_metrics():
    return CatalogStorage.compute_metrics()

@app.get("/api/products", response_model=List[EnrichedProduct])
async def list_products(
    category: Optional[str] = None,
    status: Optional[str] = None, # "ready", "pending"
    search: Optional[str] = None
):
    products = CatalogStorage.get_all()

    if category and category != "all":
        products = [p for p in products if p.taxonomy.primary_category.lower() == category.lower()]

    if status:
        if status == "ready":
            products = [p for p in products if p.commerce_ready]
        elif status == "pending":
            products = [p for p in products if not p.commerce_ready]

    if search:
        s = search.lower()
        products = [
            p for p in products 
            if s in p.title.lower() or s in p.sku.lower() or s in p.brand.lower()
        ]

    return products

@app.get("/api/products/{product_id}", response_model=EnrichedProduct)
async def get_product(product_id: str):
    p = CatalogStorage.get_by_id(product_id)
    if not p:
        raise HTTPException(status_code=404, detail="Product not found")
    return p

@app.post("/api/enrich/single", response_model=EnrichedProduct)
async def enrich_single(raw_input: RawProductInput):
    enriched = EnrichmentEngine.enrich_product(raw_input)
    CatalogStorage.add_or_update(enriched)
    return enriched

@app.post("/api/enrich/batch", response_model=BatchProcessResponse)
async def enrich_batch(request: BatchProcessRequest):
    results: List[EnrichedProduct] = []
    for item in request.products:
        enriched = EnrichmentEngine.enrich_product(item)
        CatalogStorage.add_or_update(enriched)
        results.append(enriched)

    return BatchProcessResponse(
        total_submitted=len(request.products),
        successful_enriched=len(results),
        enriched_products=results,
        summary_metrics=CatalogStorage.compute_metrics()
    )

class UpdateProductRequest(BaseModel):
    title: Optional[str] = None
    brand: Optional[str] = None
    rich_description: Optional[str] = None
    bullet_points: Optional[List[str]] = None
    commerce_ready: Optional[bool] = None

@app.put("/api/products/{product_id}", response_model=EnrichedProduct)
async def update_product(product_id: str, updates: UpdateProductRequest):
    p = CatalogStorage.get_by_id(product_id)
    if not p:
        raise HTTPException(status_code=404, detail="Product not found")

    if updates.title is not None:
        p.title = updates.title
    if updates.brand is not None:
        p.brand = updates.brand
    if updates.rich_description is not None:
        p.rich_description = updates.rich_description
    if updates.bullet_points is not None:
        p.bullet_points = updates.bullet_points
    if updates.commerce_ready is not None:
        p.commerce_ready = updates.commerce_ready

    CatalogStorage.add_or_update(p)
    return p

@app.delete("/api/products/{product_id}")
async def delete_product(product_id: str):
    success = CatalogStorage.delete(product_id)
    if not success:
        raise HTTPException(status_code=404, detail="Product not found")
    return {"message": "Product deleted successfully", "id": product_id}

@app.post("/api/reset-seeds")
async def reset_seeds():
    CatalogStorage._products.clear()
    CatalogStorage.initialize_seeds()
    return {"message": "Catalog reset to default seed items", "total": len(CatalogStorage.get_all())}

# ==================== B2B MASTER DATA & PART INTERCHANGE ENGINE ====================

@app.get("/api/b2b/cross-references", response_model=List[CrossReferenceItem])
async def get_b2b_cross_references(query: Optional[str] = Query(None)):
    return B2BMasterEngine.get_cross_references(query)

@app.post("/api/b2b/cross-references", response_model=CrossReferenceItem)
async def create_b2b_cross_reference(item: CrossReferenceItem):
    return B2BMasterEngine.add_cross_reference(item)

@app.post("/api/b2b/normalize-spec", response_model=UnitConversionResponse)
async def normalize_b2b_spec(req: UnitConversionRequest):
    return B2BMasterEngine.normalize_unit(req)

@app.post("/api/b2b/punchout/generate", response_model=PunchoutGenerateResponse)
async def generate_punchout_payload(req: PunchoutGenerateRequest):
    return B2BMasterEngine.generate_punchout_cart(req)

@app.get("/api/b2b/compliance-audit", response_model=List[ComplianceAuditItem])
async def get_b2b_compliance_audit():
    return B2BMasterEngine.run_compliance_audit()

# ==================== AI COPILOT & AGENTIC CHAT ENGINE ====================

@app.post("/api/copilot/chat", response_model=CopilotQueryResponse)
async def execute_copilot_chat(req: CopilotQueryRequest):
    if not req.query or not req.query.strip():
        raise HTTPException(status_code=400, detail="Copilot query cannot be empty")
    resp = AICopilotEngine.execute_copilot_prompt(req)
    EventBusService.emit(
        event_type="copilot.query.executed",
        title=f"AI Copilot Queried: {req.query[:40]}...",
        description=f"Intent resolved: {resp.intent} (Confidence: {round(resp.confidence*100)}%)",
        severity="INFO",
        source="copilot.agent",
        metadata={"intent": resp.intent, "confidence": resp.confidence}
    )
    return resp

# ==================== UNIHACK 2026 BENCHMARK & EVALUATION ARENA ====================

@app.get("/api/hackathon/challenges", response_model=List[HackathonChallenge])
async def get_hackathon_challenges():
    return UniHackEngine.get_challenges()

@app.get("/api/hackathon/leaderboard", response_model=List[BenchmarkScore])
async def get_hackathon_leaderboard():
    return UniHackEngine.get_leaderboard()

@app.post("/api/hackathon/evaluate", response_model=EvaluateSubmissionResponse)
async def evaluate_hackathon_submission(req: EvaluateSubmissionRequest):
    result = UniHackEngine.evaluate_challenge(req)
    EventBusService.emit(
        event_type="hackathon.challenge.evaluated",
        title=f"UniHack Challenge Evaluated: {req.challenge_id}",
        description=f"Model: {req.model_name} | Accuracy: {result.accuracy_pct}% | Latency: {result.execution_time_ms}ms",
        severity="SUCCESS",
        source="unihack.arena",
        metadata={"challenge_id": req.challenge_id, "accuracy": result.accuracy_pct}
    )
    return result

# ==================== REAL-TIME EVENT BUS & SYSTEM TELEMETRY ====================

@app.get("/api/events", response_model=List[PlatformEvent])
async def get_platform_events(
    limit: int = Query(50, ge=1, le=200),
    event_type: Optional[str] = None,
    severity: Optional[str] = None
):
    return EventBusService.get_events(limit=limit, event_type=event_type, severity=severity)

@app.post("/api/events/emit", response_model=PlatformEvent)
async def emit_platform_event(event: PlatformEvent):
    return EventBusService.publish(event)

@app.post("/api/events/clear")
async def clear_platform_events():
    EventBusService.clear()
    return {"message": "Event log reset successfully"}

# ==================== EXPORT ROUTES ====================

@app.get("/api/export/{export_format}")
async def export_catalog(export_format: str):
    products = CatalogStorage.get_all()
    fmt = export_format.lower()

    EventBusService.emit(
        event_type="catalog.export.dispatched",
        title=f"Catalog Export Generated: {fmt.upper()}",
        description=f"Exported {len(products)} master records formatted for {fmt.upper()} syndication.",
        severity="SUCCESS",
        source="exporter",
        metadata={"format": fmt, "record_count": len(products)}
    )

    if fmt in ["enterprise_b2b", "b2b_mdm", "json", "unilog"]:
        data = CommerceExporter.to_b2b_enterprise_json(products)
        return Response(
            content=data,
            media_type="application/json",
            headers={"Content-Disposition": "attachment; filename=enterprise_b2b_catalog_export.json"}
        )
    elif fmt == "shopify" or fmt == "shopify_csv":
        data = CommerceExporter.to_shopify_csv(products)
        return Response(
            content=data,
            media_type="text/csv",
            headers={"Content-Disposition": "attachment; filename=shopify_products_export.csv"}
        )
    elif fmt == "amazon" or fmt == "amazon_csv":
        data = CommerceExporter.to_amazon_csv(products)
        return Response(
            content=data,
            media_type="text/csv",
            headers={"Content-Disposition": "attachment; filename=amazon_inventory_export.csv"}
        )
    else:
        raise HTTPException(status_code=400, detail=f"Unsupported format '{export_format}'. Use 'enterprise_b2b', 'shopify', or 'amazon'.")

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("app.main:app", host="0.0.0.0", port=8000, reload=True)

