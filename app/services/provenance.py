from typing import Dict, Any, Optional
from app.models import AttributeField

class ProvenanceEngine:
    """
    Constructs explainability records, confidence calibration, 
    and audit citations for every product attribute.
    """

    SOURCE_TYPES = {
        "exact": "Exact Match (Supplier Specification)",
        "nlp_extractor": "NLP Multi-Source Token Extractor",
        "taxonomy_graph": "Commerce Taxonomy Classification Rule",
        "unit_normalizer": "Standardized Unit Normalization Engine",
        "ai_synthesis": "Generative LLM Feature Synthesis",
        "supplier_doc": "Parsed Catalog / Data Sheet",
        "heuristic": "Category Attribute Default Heuristic"
    }

    @classmethod
    def create_field(
        cls,
        name: str,
        value: Any,
        source_type: str = "nlp_extractor",
        confidence: float = 0.90,
        snippet: Optional[str] = None,
        reasoning: Optional[str] = None,
        unit: Optional[str] = None,
        normalized_value: Optional[str] = None
    ) -> AttributeField:
        
        display_source = cls.SOURCE_TYPES.get(source_type, source_type)
        
        if not reasoning:
            if source_type == "exact":
                reasoning = f"Directly matched from input specification payload for '{name}'."
            elif source_type == "nlp_extractor":
                reasoning = f"Extracted from product text matching token context: '{snippet or value}'."
            elif source_type == "unit_normalizer":
                reasoning = f"Normalized value '{value}' to SI / standard commerce format '{normalized_value}'."
            elif source_type == "taxonomy_graph":
                reasoning = f"Derived from hierarchical category ontology mapping."
            elif source_type == "ai_synthesis":
                reasoning = f"Synthesized via domain knowledge base for product type."
            else:
                reasoning = f"Inferred through multi-attribute contextual analysis."

        return AttributeField(
            name=name,
            value=value,
            normalized_value=normalized_value or str(value),
            unit=unit,
            confidence=round(max(0.1, min(1.0, confidence)), 2),
            source_type=display_source,
            provenance_snippet=snippet,
            reasoning=reasoning,
            is_valid=True
        )
