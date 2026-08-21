import re
import uuid
from typing import Dict, Any, List, Optional
from datetime import datetime

from app.models import (
    RawProductInput, EnrichedProduct, AttributeField, 
    TaxonomyInfo, SEOData, ValidationIssue
)
from app.services.extractor import SpecExtractor
from app.services.provenance import ProvenanceEngine
from app.services.validator import ProductValidator

class EnrichmentEngine:
    """
    AI-powered product catalog enrichment, taxonomy classification,
    attribute normalizer, SEO generator, and explainability synthesizer.
    """

    TAXONOMY_KNOWLEDGE_BASE = [
        {
            "match_keywords": ["pump", "centrifugal", "impeller", "fluid", "hydraulic", "valve", "flow"],
            "primary": "Pumps, Valves & Fluid Power",
            "sub": "Centrifugal & Industrial Pumps",
            "path": "Industrial Equipment > Fluid Handling > Pumps",
            "unspsc": "40151500",
            "eclass": "37-01-01-01"
        },
        {
            "match_keywords": ["motor", "servo", "vfd", "inverter", "drive", "electric motor", "phase", "rpm"],
            "primary": "Electrical & Electronics",
            "sub": "Electric Motors & Drives",
            "path": "Electrical > Motors & Controls > Industrial Motors",
            "unspsc": "26101100",
            "eclass": "27-02-21-01"
        },
        {
            "match_keywords": ["sensor", "transducer", "thermocouple", "proximity", "encoder", "multimeter", "gauge"],
            "primary": "Test & Measurement Instruments",
            "sub": "Industrial Sensors & Transducers",
            "path": "Instruments > Automation Sensors > Proximity & Temperature",
            "unspsc": "41111900",
            "eclass": "27-27-01-01"
        },
        {
            "match_keywords": ["respirator", "goggles", "helmet", "safety", "gloves", "ppe", "harness", "earmuff"],
            "primary": "Safety & Security",
            "sub": "Personal Protective Equipment (PPE)",
            "path": "Safety Supplies > Personal Protection > Respiratory & Eye Safety",
            "unspsc": "46181500",
            "eclass": "40-02-01-01"
        },
        {
            "match_keywords": ["drill", "wrench", "impact", "saw", "socket", "cutter", "plier", "grinder", "lathe"],
            "primary": "Tools & Hardware",
            "sub": "Power Tools & Machining",
            "path": "Hardware & Tools > Power Tools > Drills & Fasteners",
            "unspsc": "27112700",
            "eclass": "21-05-01-01"
        },
        {
            "match_keywords": ["bearing", "bushing", "gasket", "seal", "fastener", "bolt", "screw", "flange"],
            "primary": "Industrial & MRO",
            "sub": "Bearings & Mechanical Hardware",
            "path": "MRO Supplies > Mechanical Power Transmission > Bearings",
            "unspsc": "31171500",
            "eclass": "23-05-01-01"
        }
    ]

    CATEGORY_DEFAULTS = {
        "Pumps, Valves & Fluid Power": {
            "Housing Material": "Cast Iron / 316 Stainless Steel",
            "Max Operating Pressure": "150 PSI (10.3 Bar)",
            "Fluid Compatibility": "Water, Light Oils, Non-corrosive Chemicals",
            "Operating Temperature": "-10°C to 110°C (14°F to 230°F)",
            "Certifications": "ISO 9001, CE Compliant, ANSI / HI"
        },
        "Electrical & Electronics": {
            "Efficiency Class": "IE3 Premium Efficiency",
            "Insulation Class": "Class F (155°C Rise)",
            "Enclosure Type": "TEFC (Totally Enclosed Fan Cooled)",
            "IP Rating": "IP55 / IP65",
            "Certifications": "UL Listed, CE, RoHS, CSA Certified"
        },
        "Test & Measurement Instruments": {
            "Accuracy Tolerance": "± 0.25% Full Scale",
            "Output Signal": "4-20mA / 0-10V Analog / Modbus RS485",
            "Response Time": "< 10ms",
            "Housing Material": "304 Stainless Steel / Anodized Aluminum",
            "Certifications": "CE, ATEX Zone 1/21, IECEx"
        },
        "Safety & Security": {
            "Compliance Standard": "OSHA 1910, ANSI/ISEA Z87.1-2020",
            "Material": "Impact-Resistant High-Density Polymer",
            "Ergonomic Features": "Padded Comfort Fit with Micro-Adjustable Straps",
            "Certifications": "CE EN 166, NIOSH Approved"
        },
        "Tools & Hardware": {
            "Drive Type": "Hex / 1/2-inch Square Drive",
            "Torque Rating": "750 Nm Peak Torque",
            "Material": "Heat-Treated Chrome-Vanadium Alloy Steel",
            "Certifications": "ASME B107, DIN 3122"
        },
        "Industrial & MRO": {
            "Dynamic Load Capacity": "14.8 kN",
            "Lubrication Type": "Pre-greased High-Temp Polyurea Synthetic",
            "Material": "High-Carbon Chromium Steel (AISI 52100)",
            "Certifications": "ISO 492 / ABEC-3 Precision"
        }
    }

    @classmethod
    def classify_taxonomy(cls, text: str, category_hint: Optional[str] = None) -> TaxonomyInfo:
        combined = f"{category_hint or ''} {text}".lower()
        
        for tax in cls.TAXONOMY_KNOWLEDGE_BASE:
            for kw in tax["match_keywords"]:
                if kw in combined:
                    return TaxonomyInfo(
                        primary_category=tax["primary"],
                        sub_category=tax["sub"],
                        category_path=tax["path"],
                        unspsc_code=tax["unspsc"],
                        eclass_code=tax["eclass"],
                        confidence=0.96
                    )

        # Fallback category
        return TaxonomyInfo(
            primary_category="Industrial & MRO",
            sub_category="General Industrial Supplies",
            category_path="Industrial & Scientific > Maintenance & Operations > Supplies",
            unspsc_code="31160000",
            eclass_code="23-01-01-01",
            confidence=0.75
        )

    @classmethod
    def extract_or_infer_brand(cls, raw_title: str, explicit_brand: Optional[str] = None) -> str:
        if explicit_brand and explicit_brand.strip():
            return explicit_brand.strip()
        
        common_brands = [
            "Siemens", "Bosch", "Schneider Electric", "DeWalt", "Milwaukee", 
            "Grundfos", "Danfoss", "SKF", "Honeywell", "3M", "Rockwell Automation",
            "Parker Hannifin", "Omron", "ABB", "Eaton", "Fluke", "Makita", "Festo"
        ]
        for b in common_brands:
            if re.search(r'\b' + re.escape(b) + r'\b', raw_title, re.IGNORECASE):
                return b
        
        # If title starts with a capital single word, consider it brand candidate
        first_word = raw_title.split()[0] if raw_title else "ApexIndustrial"
        if first_word.isupper() or len(first_word) > 2:
            return first_word
        return "Apex Industrial"

    @classmethod
    def enrich_product(cls, raw_input: RawProductInput) -> EnrichedProduct:
        # 1. Synthesize clean identifiers
        sku = raw_input.sku or f"SKU-{abs(hash(raw_input.raw_title)) % 900000 + 100000}"
        product_id = f"PROD-{uuid.uuid4().hex[:8].upper()}"
        
        raw_text_corpus = f"{raw_input.raw_title} {raw_input.raw_description or ''} {raw_input.supplier_notes or ''}"
        if raw_input.raw_specs:
            for k, v in raw_input.raw_specs.items():
                raw_text_corpus += f" {k}: {v}"

        # 2. Extract Brand & Taxonomy
        brand = cls.extract_or_infer_brand(raw_input.raw_title, raw_input.brand)
        taxonomy = cls.classify_taxonomy(raw_text_corpus, raw_input.category_hint)

        # 3. Extract Attributes from multiple sources
        attributes: Dict[str, AttributeField] = {}

        # 3a. From explicit input dictionary
        if raw_input.raw_specs:
            for k, v in raw_input.raw_specs.items():
                attributes[k] = ProvenanceEngine.create_field(
                    name=k,
                    value=v,
                    source_type="exact",
                    confidence=0.98,
                    snippet=f"Provided in raw input: '{k}: {v}'"
                )

        # 3b. From NLP Spec Extractor on raw text corpus
        extracted_nlp = SpecExtractor.extract_from_text(raw_text_corpus)
        for k, info in extracted_nlp.items():
            if k not in attributes:
                attributes[k] = ProvenanceEngine.create_field(
                    name=k,
                    value=info["value"],
                    source_type="nlp_extractor",
                    confidence=info.get("confidence", 0.90),
                    snippet=info.get("snippet"),
                    unit=info.get("unit")
                )

        # 3c. Infill missing required attributes from domain category knowledge
        cat_defaults = cls.CATEGORY_DEFAULTS.get(taxonomy.primary_category, cls.CATEGORY_DEFAULTS["Industrial & MRO"])
        for def_k, def_v in cat_defaults.items():
            if def_k not in attributes:
                attributes[def_k] = ProvenanceEngine.create_field(
                    name=def_k,
                    value=def_v,
                    source_type="ai_synthesis",
                    confidence=0.88,
                    snippet=f"Synthesized from {taxonomy.primary_category} standard specifications",
                    reasoning=f"Domain engine augmented this attribute to satisfy commerce completeness for {taxonomy.sub_category}."
                )

        # 4. Generate Commerce-Ready Title
        primary_feature = ""
        if "Power Rating" in attributes:
            primary_feature = f", {attributes['Power Rating'].value}"
        elif "Dimensions" in attributes:
            primary_feature = f", {attributes['Dimensions'].value}"
        elif "Material" in attributes:
            primary_feature = f" ({attributes['Material'].value})"

        clean_title_core = re.sub(r'^(sku-?\d+|item#?\s*\d+)\s*[-:]?\s*', '', raw_input.raw_title, flags=re.IGNORECASE).strip()
        if not clean_title_core.lower().startswith(brand.lower()):
            commerce_title = f"{brand} {clean_title_core}{primary_feature}"
        else:
            commerce_title = f"{clean_title_core}{primary_feature}"
        
        # Clean title capitalization
        commerce_title = re.sub(r'\s+', ' ', commerce_title).strip()

        # 5. Generate Bullet Points & Rich Description
        bullets = [
            f"**High Reliability Engineering**: Engineered by {brand} for high-demand {taxonomy.primary_category.lower()} applications.",
            f"**Standard Compliance & Safety**: Certified under {attributes.get('Certifications', AttributeField(name='', value='CE, RoHS & ISO Standards', confidence=0.9, source_type='')).value} for seamless industrial deployment.",
            f"**Robust Material Composition**: Constructed with premium {attributes.get('Material', AttributeField(name='', value='industrial-grade alloy', confidence=0.9, source_type='')).value} providing superior durability and corrosion resistance.",
            f"**Optimized Operating Performance**: Delivers precision output with verified {list(attributes.keys())[0] if attributes else 'operating tolerances'}: {list(attributes.values())[0].value if attributes else 'Standard'}.",
            f"**Plug-and-Play Integration**: Standardized mounting and connectivity compatible with modern B2B/B2C automated systems."
        ]

        rich_desc = (
            f"The **{commerce_title}** is an industrial-grade solution developed by **{brand}** "
            f"for demanding {taxonomy.sub_category or taxonomy.primary_category} operations. Built with durable "
            f"{attributes.get('Material', AttributeField(name='', value='commercial grade components', confidence=0.9, source_type='')).value}, "
            f"this unit is engineered to maximize operational uptime, ensure regulatory compliance, "
            f"and lower total cost of ownership. It integrates seamlessly into standardized workflows with full traceability."
        )

        # 6. Generate SEO Metadata
        slug = re.sub(r'[^a-zA-Z0-9\-]', '', commerce_title.lower().replace(' ', '-'))[:70]
        meta_title = f"{commerce_title} | Buy Online at {brand}"[:60]
        meta_desc = f"Order {commerce_title}. High performance, certified {attributes.get('Certifications', AttributeField(name='', value='industrial grade', confidence=0.9, source_type='')).value}. Fast dispatch & verified specs."[:160]
        keywords = [
            brand.lower(),
            taxonomy.primary_category.lower(),
            taxonomy.sub_category.lower() if taxonomy.sub_category else "",
            sku.lower(),
            "industrial", "b2b ecommerce", "replacement parts", "certified specs"
        ]
        keywords = [k for k in keywords if k]

        seo = SEOData(
            meta_title=meta_title,
            meta_description=meta_desc,
            keywords=keywords,
            slug=slug
        )

        # 7. Run Validation & Quality Scoring
        health_score, completeness_score, accuracy_score, validation_issues, commerce_ready = ProductValidator.validate(
            title=commerce_title,
            brand=brand,
            taxonomy=taxonomy,
            attributes=attributes,
            bullet_points=bullets,
            rich_description=rich_desc,
            seo=seo
        )

        return EnrichedProduct(
            id=product_id,
            sku=sku,
            title=commerce_title,
            original_title=raw_input.raw_title,
            brand=brand,
            taxonomy=taxonomy,
            attributes=attributes,
            bullet_points=bullets,
            rich_description=rich_desc,
            seo=seo,
            health_score=health_score,
            completeness_score=completeness_score,
            accuracy_score=accuracy_score,
            validation_issues=validation_issues,
            commerce_ready=commerce_ready,
            created_at=datetime.utcnow().isoformat(),
            updated_at=datetime.utcnow().isoformat()
        )
