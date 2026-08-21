import datetime
import uuid
from typing import Dict, Any, List, Optional
from pydantic import BaseModel, Field

class PlatformEvent(BaseModel):
    id: str = Field(default_factory=lambda: f"evt_{uuid.uuid4().hex[:8]}")
    timestamp: str = Field(default_factory=lambda: datetime.datetime.utcnow().isoformat() + "Z")
    event_type: str # e.g. "catalog.product.created", "catalog.anomaly.detected", "batch.chunk_processed", "webhook.dispatched", "file.uploaded"
    severity: str = "INFO" # "INFO", "SUCCESS", "WARNING", "ERROR", "SECURITY"
    source: str = "core.engine" # "core.engine", "transformer", "batch.worker", "webhook.agent", "auth"
    title: str
    description: str
    metadata: Dict[str, Any] = {}

class EventBusService:
    _events: List[PlatformEvent] = []
    _max_events: int = 500

    @classmethod
    def initialize_seeds(cls):
        if cls._events:
            return
        
        seeds = [
            PlatformEvent(
                event_type="system.boot",
                severity="SUCCESS",
                source="core.engine",
                title="OmniData Quantum Engine Initialized",
                description="High-throughput stream processing pool and 3D spatial indexer online.",
                metadata={"workers": 8, "memory_allocation_mb": 512, "version": "3.5.0"}
            ),
            PlatformEvent(
                event_type="catalog.taxonomy.loaded",
                severity="INFO",
                source="core.engine",
                title="UNSPSC v26.0 Taxonomy Dictionary Loaded",
                description="Successfully loaded 45,000+ hierarchical engineering taxonomy codes.",
                metadata={"codes_count": 45120, "index_type": "RadixTree"}
            ),
            PlatformEvent(
                event_type="catalog.product.enriched",
                severity="SUCCESS",
                source="transformer",
                title="Product SKU CR10-8 Auto-Enriched",
                description="Extracted 14 mechanical attributes with 98.4% confidence score.",
                metadata={"sku": "CR10-8", "brand": "Grundfos", "health_score": 96}
            ),
            PlatformEvent(
                event_type="catalog.anomaly.detected",
                severity="WARNING",
                source="ai.radar",
                title="Unit Inconsistency Flagged",
                description="SKU VORTEX-TURB detected non-standard power rating format.",
                metadata={"sku": "VORTEX-TURB", "severity": "WARNING", "rule": "ISO 80000-1"}
            ),
            PlatformEvent(
                event_type="webhook.dispatched",
                severity="SUCCESS",
                source="webhook.agent",
                title="Shopify Webhook Notification Delivered",
                description="HTTP 200 OK delivery with HMAC-SHA256 signature.",
                metadata={"target": "https://api.commerce-hub.internal/v1/catalog-events", "latency_ms": 38.4}
            )
        ]
        cls._events = seeds

    @classmethod
    def publish(cls, event: PlatformEvent) -> PlatformEvent:
        cls._events.insert(0, event)
        if len(cls._events) > cls._max_events:
            cls._events = cls._events[:cls._max_events]
        return event

    @classmethod
    def emit(cls, event_type: str, title: str, description: str, severity: str = "INFO", source: str = "core.engine", metadata: Dict[str, Any] = None) -> PlatformEvent:
        evt = PlatformEvent(
            event_type=event_type,
            title=title,
            description=description,
            severity=severity,
            source=source,
            metadata=metadata or {}
        )
        return cls.publish(evt)

    @classmethod
    def get_events(cls, limit: int = 50, event_type: Optional[str] = None, severity: Optional[str] = None) -> List[PlatformEvent]:
        cls.initialize_seeds()
        filtered = cls._events
        if event_type and event_type != "all":
            filtered = [e for e in filtered if event_type.lower() in e.event_type.lower()]
        if severity and severity != "all":
            filtered = [e for e in filtered if e.severity.lower() == severity.lower()]
        return filtered[:limit]

    @classmethod
    def clear(cls):
        cls._events.clear()
        cls.initialize_seeds()
