import json
import urllib.request
import urllib.parse
import sys

API_BASE = "http://127.0.0.1:8000"
FRONTEND_BASE = "http://localhost:3000"

results = []

def test_endpoint(name: str, method: str, path: str, payload=None, expected_status=200):
    url = f"{API_BASE}{path}"
    headers = {"Content-Type": "application/json", "User-Agent": "FeatureTester/1.0"}
    data = json.dumps(payload).encode('utf-8') if payload else None
    req = urllib.request.Request(url, data=data, headers=headers, method=method)
    
    try:
        with urllib.request.urlopen(req, timeout=10) as resp:
            status = resp.status
            body = resp.read().decode('utf-8')
            json_body = json.loads(body) if resp.headers.get_content_type() == 'application/json' else body
            is_ok = status == expected_status
            results.append({
                "feature": name,
                "endpoint": f"{method} {path}",
                "status": status,
                "passed": is_ok,
                "details": f"Received {status} OK"
            })
            print(f"  [PASS] {name} ({method} {path}) -> HTTP {status}")
            return json_body
    except urllib.error.HTTPError as e:
        body = e.read().decode('utf-8')
        results.append({
            "feature": name,
            "endpoint": f"{method} {path}",
            "status": e.code,
            "passed": e.code == expected_status,
            "details": f"HTTPError {e.code}: {body[:200]}"
        })
        print(f"  [{'PASS' if e.code == expected_status else 'FAIL'}] {name} -> HTTP {e.code} ({e.reason})")
        return None
    except Exception as e:
        results.append({
            "feature": name,
            "endpoint": f"{method} {path}",
            "status": 0,
            "passed": False,
            "details": str(e)
        })
        print(f"  [FAIL] {name} -> Exception: {e}")
        return None

def run_all_tests():
    print("\n==================================================================")
    print("        OMNIDATA ENTERPRISE PLATFORM - FULL FEATURE AUDIT        ")
    print("==================================================================\n")
    
    # 1. Next.js Frontend UI Check
    try:
        with urllib.request.urlopen(FRONTEND_BASE, timeout=10) as resp:
            print(f"  [PASS] Next.js Frontend Web UI ({FRONTEND_BASE}) -> HTTP {resp.status}")
            results.append({"feature": "Next.js Frontend Web UI", "endpoint": "GET http://localhost:3000", "status": resp.status, "passed": True, "details": "Frontend responding"})
    except Exception as e:
        print(f"  [FAIL] Next.js Frontend Web UI -> {e}")
        results.append({"feature": "Next.js Frontend Web UI", "endpoint": "GET http://localhost:3000", "status": 0, "passed": False, "details": str(e)})

    # 2. Authentication
    auth_resp = test_endpoint("User Authentication (Login)", "POST", "/api/auth/login", payload={"email": "admin@omnicatalog.ai", "password": "admin123"})
    test_endpoint("Current User Profile (/me)", "GET", "/api/auth/me")
    test_endpoint("Audit & User Activity Logs", "GET", "/api/auth/activity")

    # 3. Catalog Health & Metrics
    test_endpoint("Catalog Health & Real-time Metrics", "GET", "/api/metrics")

    # 4. Product Catalog Records
    products = test_endpoint("Master Golden Records Catalog", "GET", "/api/products")
    first_id = products[0]["id"] if products and len(products) > 0 else "PROD-9C12BEA4"
    test_endpoint(f"Single Product Record Details (ID: {first_id})", "GET", f"/api/products/{first_id}")

    # 5. Universal Structured Data Transformer
    transform_payload = {
        "input_text": "Grundfos CR 10-8 vertical multistage centrifugal pump, 3 kW 400V 50Hz, flow 10 m3/h, head 65m, stainless steel AISI 304, PN16 oval flange.",
        "target_schema": "product"
    }
    test_endpoint("Universal Structured Data Transformer", "POST", "/api/transform/structured", payload=transform_payload)
    test_endpoint("Available Structured Schemas", "GET", "/api/schemas")

    # 6. Single & Batch Enrichment
    enrich_single_payload = {
        "sku": "SKU-SIEM-32A",
        "raw_title": "Siemens 3RT2027-1BB40 power contactor 3-pole 32A AC-3 15kW / 400V 1NO+1NC 24V DC screw terminal",
        "brand": "Siemens",
        "raw_description": "High performance industrial contactor for motor control and automation.",
        "category_hint": "Electrical & Industrial Automation"
    }
    test_endpoint("AI Spec Extraction & Normalization", "POST", "/api/enrich/single", payload=enrich_single_payload)

    batch_payload = {
        "products": [
            {
                "sku": "SKU-SKF-6205",
                "raw_title": "SKF 6205-2RS1 Deep Groove Ball Bearing 25x52x15 mm rubber contact seals",
                "brand": "SKF",
                "raw_description": "Single row deep groove ball bearing with synthetic rubber contact seals.",
                "category_hint": "Bearings & Power Transmission"
            },
            {
                "sku": "SKU-PARK-SOL12",
                "raw_title": "Parker Hannifin 2-way Brass Solenoid Valve 24V DC 1/2 in NPT 150 PSI",
                "brand": "Parker Hannifin",
                "raw_description": "Normally closed solenoid valve for industrial fluid handling.",
                "category_hint": "Fluid Power & Valves"
            }
        ]
    }
    test_endpoint("Batch Catalog Ingestion & Ingestion Engine", "POST", "/api/enrich/batch", payload=batch_payload)

    # 7. LightGBM Predictive Intelligence Engine
    predict_payload = {
        "title": "Siemens 3RT2027-1BB40 Industrial Contactor",
        "category": "Industrial Automation",
        "brand": "Siemens",
        "price": 145.50,
        "spec_count": 8,
        "description_length": 250,
        "completeness_score": 0.94
    }
    test_endpoint("LightGBM Single SKU ML Prediction", "POST", "/api/predict/single", payload=predict_payload)
    test_endpoint("LightGBM Catalog Batch Scoring", "GET", "/api/predict/batch-catalog")
    test_endpoint("LightGBM Model Architecture & Telemetry", "GET", "/api/predict/model-info")

    # 8. Advanced AI Intelligence Layer
    test_endpoint("Catalog Duplicate & Similarity Analysis", "GET", "/api/intelligence/duplicates")
    test_endpoint("Catalog Anomaly Detection", "GET", "/api/intelligence/anomalies")
    test_endpoint("3D Knowledge Graph Generation", "GET", "/api/intelligence/graph")
    test_endpoint("3D Spatial Clustering Embeddings", "GET", "/api/intelligence/clusters")
    test_endpoint("AI Semantic Catalog Search", "GET", "/api/intelligence/search?q=centrifugal+pump")

    # 9. 3D Digital Twin Spec
    test_endpoint(f"3D Digital Twin Spatial Spec (ID: {first_id})", "GET", f"/api/3d/digital-twin/{first_id}")

    # 10. AI Anomaly Self-Healing
    fix_payload = {
        "product_id": first_id,
        "anomaly_type": "unit_conflict"
    }
    test_endpoint("AI Anomaly Self-Healing Engine", "POST", "/api/intelligence/fix-anomaly", payload=fix_payload)

    # 11. Synthetic Data Generator
    synth_payload = {"count": 2, "category": "Industrial Pumps & Valves"}
    test_endpoint("Synthetic MDM Training Data Generator", "POST", "/api/tools/generate-synthetic", payload=synth_payload)

    # 12. B2B Master Data & Part Interchange
    test_endpoint("B2B Cross-Reference OEM Interchange Database", "GET", "/api/b2b/cross-references")
    normalize_payload = {
        "category": "pressure",
        "input_value": 150.0,
        "from_unit": "psi",
        "to_unit": "bar"
    }
    test_endpoint("B2B Engineering Spec Normalizer", "POST", "/api/b2b/normalize-spec", payload=normalize_payload)
    punchout_payload = {
        "protocol": "cxml",
        "erp_target": "SAP Ariba",
        "customer_tier": "Tier 1 - National Accounts",
        "product_ids": [first_id],
        "quantities": {first_id: 2}
    }
    test_endpoint("B2B Punchout Protocol Generator (cXML/OCI)", "POST", "/api/b2b/punchout/generate", payload=punchout_payload)
    test_endpoint("B2B Catalog Compliance Audit Engine", "GET", "/api/b2b/compliance-audit")

    # 13. AI Copilot Chat Engine
    copilot_payload = {"query": "Summarize the catalog readiness and high risk anomalies.", "context_mode": "catalog"}
    test_endpoint("Agentic AI Copilot Query Engine", "POST", "/api/copilot/chat", payload=copilot_payload)


    # 15. Export Formats
    test_endpoint("Enterprise B2B Export (JSON)", "GET", "/api/export/enterprise_b2b")
    test_endpoint("Shopify CSV Export", "GET", "/api/export/shopify")
    test_endpoint("Amazon Inventory CSV Export", "GET", "/api/export/amazon")

    # 16. Event Bus Telemetry
    test_endpoint("Real-time Event Bus Telemetry", "GET", "/api/events")

    print("\n==================================================================")
    passed_count = sum(1 for r in results if r["passed"])
    total_count = len(results)
    print(f"  TOTAL TESTS : {total_count}")
    print(f"  PASSED      : {passed_count}")
    print(f"  FAILED      : {total_count - passed_count}")
    print(f"  SUCCESS RATE: {(passed_count/total_count)*100:.1f}%")
    print("==================================================================\n")

if __name__ == "__main__":
    run_all_tests()
