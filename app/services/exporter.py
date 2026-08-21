import csv
import io
import json
from typing import List, Dict, Any
from app.models import EnrichedProduct

class CommerceExporter:
    """
    Exports enriched catalog datasets into production commerce formats:
    - Enterprise Master B2B JSON Schema (MDM / PIM format)
    - Shopify Import CSV
    - Amazon Inventory Flat File CSV
    """

    @classmethod
    def to_b2b_enterprise_json(cls, products: List[EnrichedProduct]) -> str:
        data = {
            "catalog_standard": "Enterprise Master B2B Commerce Standard v3.0",
            "extracted_count": len(products),
            "generated_at": products[0].updated_at if products else "",
            "items": [
                {
                    "item_id": p.id,
                    "sku": p.sku,
                    "standard_title": p.title,
                    "brand": p.brand,
                    "taxonomy": {
                        "category_path": p.taxonomy.category_path,
                        "primary": p.taxonomy.primary_category,
                        "unspsc": p.taxonomy.unspsc_code,
                        "eclass": p.taxonomy.eclass_code,
                        "taxonomy_confidence": p.taxonomy.confidence
                    },
                    "specifications": {
                        k: {
                            "value": v.value,
                            "unit": v.unit,
                            "confidence": v.confidence,
                            "source": v.source_type,
                            "provenance": v.provenance_snippet,
                            "audit_reasoning": v.reasoning
                        } for k, v in p.attributes.items()
                    },
                    "marketing": {
                        "bullet_points": p.bullet_points,
                        "rich_description": p.rich_description,
                        "seo_meta_title": p.seo.meta_title,
                        "seo_meta_description": p.seo.meta_description,
                        "search_keywords": p.seo.keywords
                    },
                    "quality_metrics": {
                        "health_score": p.health_score,
                        "completeness": p.completeness_score,
                        "accuracy": p.accuracy_score,
                        "commerce_ready": p.commerce_ready
                    }
                } for p in products
            ]
        }
        return json.dumps(data, indent=2)

    @classmethod
    def to_unilog_json(cls, products: List[EnrichedProduct]) -> str:
        # Backward-compatible alias
        return cls.to_b2b_enterprise_json(products)

    @classmethod
    def to_shopify_csv(cls, products: List[EnrichedProduct]) -> str:
        output = io.StringIO()
        fieldnames = [
            "Handle", "Title", "Body (HTML)", "Vendor", "Type", "Tags", 
            "Published", "Option1 Name", "Option1 Value", "Variant SKU", 
            "SEO Title", "SEO Description"
        ]
        writer = csv.DictWriter(output, fieldnames=fieldnames)
        writer.writeheader()

        for p in products:
            bullets_html = "".join([f"<li>{b}</li>" for b in p.bullet_points])
            body_html = f"<p>{p.rich_description}</p><ul>{bullets_html}</ul>"
            tags = ", ".join(p.seo.keywords + [p.taxonomy.primary_category])

            writer.writerow({
                "Handle": p.seo.slug,
                "Title": p.title,
                "Body (HTML)": body_html,
                "Vendor": p.brand,
                "Type": p.taxonomy.primary_category,
                "Tags": tags,
                "Published": "TRUE",
                "Option1 Name": "Title",
                "Option1 Value": "Default Title",
                "Variant SKU": p.sku,
                "SEO Title": p.seo.meta_title,
                "SEO Description": p.seo.meta_description
            })

        return output.getvalue()

    @classmethod
    def to_amazon_csv(cls, products: List[EnrichedProduct]) -> str:
        output = io.StringIO()
        fieldnames = [
            "item_sku", "item_name", "brand_name", "feed_product_type",
            "bullet_point1", "bullet_point2", "bullet_point3", "bullet_point4", "bullet_point5",
            "product_description", "unspsc_code", "generic_keywords"
        ]
        writer = csv.DictWriter(output, fieldnames=fieldnames)
        writer.writeheader()

        for p in products:
            b1 = p.bullet_points[0] if len(p.bullet_points) > 0 else ""
            b2 = p.bullet_points[1] if len(p.bullet_points) > 1 else ""
            b3 = p.bullet_points[2] if len(p.bullet_points) > 2 else ""
            b4 = p.bullet_points[3] if len(p.bullet_points) > 3 else ""
            b5 = p.bullet_points[4] if len(p.bullet_points) > 4 else ""

            writer.writerow({
                "item_sku": p.sku,
                "item_name": p.title,
                "brand_name": p.brand,
                "feed_product_type": p.taxonomy.sub_category or p.taxonomy.primary_category,
                "bullet_point1": b1,
                "bullet_point2": b2,
                "bullet_point3": b3,
                "bullet_point4": b4,
                "bullet_point5": b5,
                "product_description": p.rich_description,
                "unspsc_code": p.taxonomy.unspsc_code or "",
                "generic_keywords": " ".join(p.seo.keywords)
            })

        return output.getvalue()
