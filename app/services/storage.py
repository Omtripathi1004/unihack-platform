from typing import Dict, List, Optional
from app.models import EnrichedProduct, RawProductInput, CatalogMetrics
from app.services.enrichment_engine import EnrichmentEngine

class CatalogStorage:
    """
    In-memory catalog storage pre-populated with realistic industrial products 
    ready for instant live demos and validation reviews.
    """

    _products: Dict[str, EnrichedProduct] = {}

    @classmethod
    def initialize_seeds(cls):
        if cls._products:
            return

        demo_seeds = [
            RawProductInput(
                sku="GF-PUMP-CR3",
                raw_title="cr3-15 multistage pump 150psi 220v 50hz stainless steel",
                brand="Grundfos",
                raw_description="high pressure centrifugal booster pump for industrial water treatment and boiler feed. dimensions 120 x 45 x 30 cm weight 24kg.",
                category_hint="Pumps",
                supplier_notes="Direct import batch #882. Operating temp -20 to 120 C. CE certified."
            ),
            RawProductInput(
                sku="SIE-1LE1-001",
                raw_title="siemens 3-phase induction motor 7.5kw 400vac 1450rpm ie3",
                brand="Siemens",
                raw_description="cast iron heavy duty electric drive motor. TEFC enclosure, IP55 protection rating. class F insulation.",
                category_hint="Motors",
                supplier_notes="Tested under DIN EN 60034-1. UL and CSA approved."
            ),
            RawProductInput(
                sku="FLUKE-PT-710",
                raw_title="fluke 710 pressure transmitter 4-20ma output 0-100 bar",
                brand="Fluke",
                raw_description="explosion proof industrial pressure sensor with HART protocol. 316L stainless steel diaphragm. ATEX zone 1 certified.",
                category_hint="Sensors",
                supplier_notes="Operating voltage 24VDC loop power. Accuracy +/- 0.05%."
            ),
            RawProductInput(
                sku="3M-RESP-6800",
                raw_title="3m 6800 full face respirator mask reusable ansi z87.1",
                brand="3M",
                raw_description="silicone faceseal respiratory protection for toxic gas and particulate environments. Includes polycarbonate wide view lens.",
                category_hint="Safety",
                supplier_notes="NIOSH approved. Weight 400g. Standard bayonet filter connection."
            ),
            RawProductInput(
                sku="SKF-6208-2RS",
                raw_title="skf 6208 deep groove ball bearing 40x80x18 mm rubber seal",
                brand="SKF",
                raw_description="high precision chrome steel bearing pre-lubricated with synthetic grease. dynamic load rating 32.5 kn.",
                category_hint="Bearings",
                supplier_notes="ISO 9001 certified manufacturing. Max RPM 8500."
            ),
            RawProductInput(
                sku="DW-DCD999",
                raw_title="dewalt flexvolt 20v max cordless hammer drill kit 112nm",
                brand="DeWalt",
                raw_description="brushless 3-speed heavy duty tool with 1/2 in metal chuck. includes 2x lithium battery and charger.",
                category_hint="Tools",
                supplier_notes="RoHS and CE compliant. Weight 1.6 kg."
            )
        ]

        for seed in demo_seeds:
            enriched = EnrichmentEngine.enrich_product(seed)
            cls._products[enriched.id] = enriched

    @classmethod
    def get_all(cls) -> List[EnrichedProduct]:
        return list(cls._products.values())

    @classmethod
    def get_by_id(cls, product_id: str) -> Optional[EnrichedProduct]:
        return cls._products.get(product_id)

    @classmethod
    def add_or_update(cls, product: EnrichedProduct) -> EnrichedProduct:
        cls._products[product.id] = product
        return product

    @classmethod
    def delete(cls, product_id: str) -> bool:
        if product_id in cls._products:
            del cls._products[product_id]
            return True
        return False

    @classmethod
    def compute_metrics(cls) -> CatalogMetrics:
        products = cls.get_all()
        total = len(products)
        if total == 0:
            return CatalogMetrics(
                total_products=0,
                commerce_ready_count=0,
                pending_review_count=0,
                avg_health_score=0.0,
                avg_completeness=0.0,
                avg_accuracy=0.0,
                high_confidence_fields_pct=0.0,
                category_breakdown={},
                common_validation_issues={}
            )

        ready = sum(1 for p in products if p.commerce_ready)
        pending = total - ready
        avg_health = sum(p.health_score for p in products) / total
        avg_comp = sum(p.completeness_score for p in products) / total
        avg_acc = sum(p.accuracy_score for p in products) / total

        total_fields = 0
        high_conf_fields = 0
        cat_breakdown: Dict[str, int] = {}
        issues_tally: Dict[str, int] = {}

        for p in products:
            cat = p.taxonomy.primary_category
            cat_breakdown[cat] = cat_breakdown.get(cat, 0) + 1

            for _, attr in p.attributes.items():
                total_fields += 1
                if attr.confidence >= 0.85:
                    high_conf_fields += 1

            for issue in p.validation_issues:
                issues_tally[issue.field] = issues_tally.get(issue.field, 0) + 1

        high_conf_pct = (high_conf_fields / max(1, total_fields)) * 100.0

        return CatalogMetrics(
            total_products=total,
            commerce_ready_count=ready,
            pending_review_count=pending,
            avg_health_score=round(avg_health, 1),
            avg_completeness=round(avg_comp, 1),
            avg_accuracy=round(avg_acc, 1),
            high_confidence_fields_pct=round(high_conf_pct, 1),
            category_breakdown=cat_breakdown,
            common_validation_issues=issues_tally
        )
