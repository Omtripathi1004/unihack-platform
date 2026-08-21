import re
from typing import Dict, List, Tuple, Any
from app.models import AttributeField, ValidationIssue, TaxonomyInfo, SEOData

class ProductValidator:
    """
    Evaluates product data quality, flags anomalies, computes completeness,
    accuracy, and overall commerce readiness score.
    """

    MANDATORY_ATTRIBUTES_BY_CATEGORY = {
        "Industrial & MRO": ["Material", "Dimensions", "Weight", "Certifications"],
        "Electrical & Electronics": ["Operating Voltage", "Power Rating", "IP Rating", "Certifications"],
        "Pumps, Valves & Fluid Power": ["Operating Pressure", "Material", "Operating Temperature", "Flow Rate"],
        "Safety & Security": ["Certifications", "Material", "Standard Compliance"],
        "Tools & Hardware": ["Material", "Dimensions", "Weight", "Finish / Coating"],
        "default": ["Brand", "Material", "Dimensions", "Weight"]
    }

    @classmethod
    def validate(
        cls,
        title: str,
        brand: str,
        taxonomy: TaxonomyInfo,
        attributes: Dict[str, AttributeField],
        bullet_points: List[str],
        rich_description: str,
        seo: SEOData
    ) -> Tuple[int, int, int, List[ValidationIssue], bool]:
        """
        Returns:
            (health_score, completeness_score, accuracy_score, validation_issues, commerce_ready)
        """
        issues: List[ValidationIssue] = []
        
        # 1. Title validation
        if not title or len(title.strip()) < 10:
            issues.append(ValidationIssue(
                field="Title",
                issue_type="format_inconsistency",
                severity="error",
                message="Title is too short or missing. Commerce standards require at least 10 characters.",
                suggested_fix="Expand title with brand, model, and primary specification."
            ))
        elif len(title) > 200:
            issues.append(ValidationIssue(
                field="Title",
                issue_type="format_inconsistency",
                severity="warning",
                message="Title exceeds recommended 200 character limit for search indices.",
                suggested_fix="Trim secondary marketing filler from title."
            ))

        # 2. Brand validation
        if not brand or brand.lower() in ["unknown", "generic", "n/a", "none"]:
            issues.append(ValidationIssue(
                field="Brand",
                issue_type="missing_required",
                severity="error",
                message="Brand name is missing or marked generic.",
                suggested_fix="Extract brand from supplier SKU or technical catalog sheet."
            ))

        # 3. Category / Taxonomy validation
        if not taxonomy.primary_category or taxonomy.primary_category == "Uncategorized":
            issues.append(ValidationIssue(
                field="Taxonomy",
                issue_type="missing_required",
                severity="error",
                message="Primary taxonomy category is unassigned.",
                suggested_fix="Apply automated UNSPSC taxonomy classifier."
            ))

        # 4. Mandatory attributes check
        cat_key = taxonomy.primary_category if taxonomy.primary_category in cls.MANDATORY_ATTRIBUTES_BY_CATEGORY else "default"
        required_attrs = cls.MANDATORY_ATTRIBUTES_BY_CATEGORY.get(cat_key, cls.MANDATORY_ATTRIBUTES_BY_CATEGORY["default"])
        
        found_attrs_count = 0
        for req in required_attrs:
            if req in attributes and attributes[req].value:
                found_attrs_count += 1
            else:
                issues.append(ValidationIssue(
                    field=req,
                    issue_type="missing_required",
                    severity="warning",
                    message=f"Recommended attribute '{req}' is missing for category '{taxonomy.primary_category}'.",
                    suggested_fix=f"Enrich '{req}' using multi-source scraping or AI spec synthesis."
                ))

        # 5. Low confidence checks & unit anomalies
        low_confidence_count = 0
        total_attrs = max(1, len(attributes))
        
        for name, field in attributes.items():
            if field.confidence < 0.70:
                low_confidence_count += 1
                issues.append(ValidationIssue(
                    field=name,
                    issue_type="low_confidence",
                    severity="info",
                    message=f"Attribute '{name}' has low confidence ({int(field.confidence * 100)}%).",
                    suggested_fix="Review explainability provenance or verify manually."
                ))

            # Numeric consistency check
            if name == "Operating Voltage" and field.value:
                volt_digits = re.findall(r'\d+', str(field.value))
                if volt_digits and int(volt_digits[0]) > 10000:
                    issues.append(ValidationIssue(
                        field="Operating Voltage",
                        issue_type="value_out_of_range",
                        severity="error",
                        message=f"Unusually high voltage value ({field.value}). Possible unit error.",
                        suggested_fix="Check if measurement was in mV or kV."
                    ))

        # 6. Description & Bullets check
        if not bullet_points or len(bullet_points) < 3:
            issues.append(ValidationIssue(
                field="Bullet Points",
                issue_type="format_inconsistency",
                severity="warning",
                message="E-commerce channels recommend at least 3-5 structured feature bullet points.",
                suggested_fix="Generate standardized key benefit bullet points."
            ))

        if not rich_description or len(rich_description.strip()) < 50:
            issues.append(ValidationIssue(
                field="Description",
                issue_type="missing_required",
                severity="warning",
                message="Product description is too brief (< 50 chars).",
                suggested_fix="Generate enriched commerce copy with technical highlights."
            ))

        # 7. SEO check
        if not seo.meta_title or not seo.meta_description:
            issues.append(ValidationIssue(
                field="SEO Meta Data",
                issue_type="missing_required",
                severity="info",
                message="SEO metadata is incomplete.",
                suggested_fix="Synthesize meta tags and keywords."
            ))

        # Calculate Scores
        # Completeness: (mandatory attrs present / total required) * 50 + (bullets >=3)*20 + (desc >=50)*20 + (seo)*10
        comp_req_ratio = found_attrs_count / max(1, len(required_attrs))
        completeness_score = int(
            (comp_req_ratio * 45) +
            (20 if len(bullet_points) >= 3 else (len(bullet_points) * 6)) +
            (20 if len(rich_description) >= 50 else 5) +
            (15 if (seo.meta_title and seo.meta_description) else 5)
        )
        completeness_score = min(100, max(15, completeness_score))

        # Accuracy score: deductions based on errors and low confidence ratio
        error_count = sum(1 for i in issues if i.severity == "error")
        warning_count = sum(1 for i in issues if i.severity == "warning")
        accuracy_deductions = (error_count * 25) + (warning_count * 8) + (low_confidence_count * 5)
        accuracy_score = max(20, min(100, 100 - accuracy_deductions))

        # Overall Health Score: Weighted blend of completeness (45%), accuracy (45%), and baseline (10%)
        health_score = int((completeness_score * 0.50) + (accuracy_score * 0.50))
        
        # Commerce readiness: No error-level issues and health score >= 80
        commerce_ready = (error_count == 0 and health_score >= 80)

        return health_score, completeness_score, accuracy_score, issues, commerce_ready
