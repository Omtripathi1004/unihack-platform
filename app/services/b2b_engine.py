import math
import uuid
import datetime
from typing import Dict, Any, List, Optional
from pydantic import BaseModel, Field

from app.models import EnrichedProduct
from app.services.storage import CatalogStorage

class CrossReferenceItem(BaseModel):
    id: str
    oem_brand: str
    oem_part_number: str
    oem_description: str
    interchange_brand: str
    interchange_sku: str
    interchange_description: str
    interchange_type: str # "Direct Fit Replacement", "Functional Alternative", "Superseded Model", "Competitor Crossover"
    fit_form_function_score: float = Field(ge=0.0, le=1.0)
    spec_comparison: Dict[str, Dict[str, str]]
    engineering_notes: str
    cost_delta_pct: float
    availability_status: str # "In Stock", "Made to Order", "2-Day Lead Time"

class UnitConversionRequest(BaseModel):
    category: str # "pressure", "dimension", "power", "torque", "flow_rate", "temperature"
    input_value: float
    from_unit: str
    to_unit: str

class UnitConversionResponse(BaseModel):
    input_value: float
    from_unit: str
    to_unit: str
    converted_value: float
    formatted_result: str
    standard_b2b_format: str
    unspsc_attribute_hint: str

class PunchoutGenerateRequest(BaseModel):
    protocol: str = "cxml" # "cxml" or "oci"
    erp_target: str = "SAP Ariba" # "SAP Ariba", "Coupa", "Epicor Prophet 21", "Infor CloudSuite", "NetSuite"
    customer_tier: str = "Tier 1 - National Accounts"
    product_ids: List[str] = []
    quantities: Dict[str, int] = {}
    buyer_cookie: Optional[str] = "OMNI-PO-COOKIE-99214"
    currency: str = "USD"

class PunchoutGenerateResponse(BaseModel):
    protocol: str
    erp_target: str
    total_amount: float
    currency: str
    line_item_count: int
    payload_content: str
    mime_type: str
    created_at: str

class ComplianceAuditItem(BaseModel):
    product_id: str
    sku: str
    title: str
    brand: str
    tier1_core_status: str # "PASS", "WARNING", "FAIL"
    tier2_specs_status: str
    tier3_regulatory_status: str
    digital_shelf_readiness_score: int # 0 - 100
    rohs_status: str # "Compliant (2015/863/EU)", "Exempt", "Non-Compliant", "Pending Audit"
    reach_svhc_status: str # "SVHC Free (<0.1%)", "Declared", "Under Review"
    prop65_warning: str # "Not Required", "Chemical Exposure Warning - Lead", "Safe Harbor"
    osha_sds_required: bool
    sds_sheet_attached: bool
    country_of_origin: str
    action_items: List[str]

# Preloaded OEM Industrial Part Cross-Reference Knowledge Base
OEM_CROSS_REFERENCES: List[CrossReferenceItem] = [
    CrossReferenceItem(
        id="XREF-001",
        oem_brand="Grundfos",
        oem_part_number="96516140",
        oem_description="CR 10-08 Vertical Multistage Centrifugal Pump 5.0 HP 3-Phase",
        interchange_brand="Flowserve",
        interchange_sku="FSV-MSP-1008-SS",
        interchange_description="Multi-Stage Inline Vertical Pressure Booster 5.0 HP 316SS",
        interchange_type="Direct Fit Replacement",
        fit_form_function_score=0.98,
        spec_comparison={
            "Horsepower": {"oem": "5.0 HP", "interchange": "5.0 HP", "match": "EXACT"},
            "Flow Capacity": {"oem": "55 GPM", "interchange": "56.5 GPM", "match": "COMPATIBLE (+2.7%)"},
            "Max Head Pressure": {"oem": "320 ft (138 PSI)", "interchange": "325 ft (140 PSI)", "match": "COMPATIBLE"},
            "Port Flange Type": {"oem": "2\" ANSI 150# Flange", "interchange": "2\" ANSI 150# Flange", "match": "EXACT"},
            "Wetted Material": {"oem": "316 Stainless Steel", "interchange": "316 Stainless Steel", "match": "EXACT"}
        },
        engineering_notes="Identical bolt circle and flange dimension. Drop-in replacement for industrial water booster Skids.",
        cost_delta_pct=-14.5,
        availability_status="In Stock"
    ),
    CrossReferenceItem(
        id="XREF-002",
        oem_brand="Allen-Bradley / Rockwell",
        oem_part_number="25B-D4P0N104",
        oem_description="PowerFlex 525 AC Drive 2.2 kW (3.0 HP), 480VAC 3-Phase",
        interchange_brand="Schneider Electric",
        interchange_sku="ATV320U22N4B",
        interchange_description="Altivar 320 Compact Variable Frequency Drive 2.2 kW 480V",
        interchange_type="Functional Alternative",
        fit_form_function_score=0.94,
        spec_comparison={
            "Power Rating": {"oem": "2.2 kW / 3.0 HP", "interchange": "2.2 kW / 3.0 HP", "match": "EXACT"},
            "Input Voltage": {"oem": "380-480V 3-Phase", "interchange": "380-500V 3-Phase", "match": "COMPATIBLE"},
            "Communication Bus": {"oem": "Embedded EtherNet/IP", "interchange": "Modbus / CANopen (EtherNet/IP Card opt)", "match": "ADAPTER_REQ"},
            "Enclosure Class": {"oem": "IP20 / NEMA Open", "interchange": "IP20", "match": "EXACT"}
        },
        engineering_notes="Requires optional fieldbus module VW3A3616 for native EtherNet/IP CIP motion networks.",
        cost_delta_pct=-18.0,
        availability_status="In Stock"
    ),
    CrossReferenceItem(
        id="XREF-003",
        oem_brand="Parker Hannifin",
        oem_part_number="D1VW001CNJW",
        oem_description="Directional Control Solenoid Valve NFPA D03 / CETOP 3, 24VDC",
        interchange_brand="Eaton Vickers",
        interchange_sku="DG4V-3-2N-M-U-H7-60",
        interchange_description="Solenoid Operated Directional Subplate Valve D03 24VDC",
        interchange_type="Direct Fit Replacement",
        fit_form_function_score=0.99,
        spec_comparison={
            "Subplate Mount": {"oem": "ISO 4401-03 / NFPA D03", "interchange": "ISO 4401-03 / NFPA D03", "match": "EXACT"},
            "Max Operating PSI": {"oem": "5000 PSI (350 Bar)", "interchange": "5075 PSI (350 Bar)", "match": "EXACT"},
            "Solenoid Voltage": {"oem": "24V DC / DIN 43650", "interchange": "24V DC / DIN 43650", "match": "EXACT"},
            "Spool Center Position": {"oem": "Closed Center (P, A, B, T blocked)", "interchange": "Closed Center", "match": "EXACT"}
        },
        engineering_notes="100% mechanical & electrical intermateable. Fits standard D03 manifolds with zero modification.",
        cost_delta_pct=-8.2,
        availability_status="In Stock"
    ),
    CrossReferenceItem(
        id="XREF-004",
        oem_brand="Siemens",
        oem_part_number="3RT2026-1BB40",
        oem_description="SIRIUS Magnetic Contactor 25A 11kW (15HP) 24VDC Coil 1NO+1NC",
        interchange_brand="Schneider Electric",
        interchange_sku="LC1D25BD",
        interchange_description="TeSys Deca IEC Contactor 25A 3P AC-3 24VDC Standard Coil",
        interchange_type="Direct Fit Replacement",
        fit_form_function_score=0.97,
        spec_comparison={
            "Rated Current (AC-3)": {"oem": "25 Amperes", "interchange": "25 Amperes", "match": "EXACT"},
            "Motor HP (480V)": {"oem": "15 HP", "interchange": "15 HP", "match": "EXACT"},
            "Coil Voltage": {"oem": "24V DC", "interchange": "24V DC", "match": "EXACT"},
            "DIN Rail Mounting": {"oem": "35mm DIN EN 60715", "interchange": "35mm DIN EN 60715", "match": "EXACT"}
        },
        engineering_notes="Direct DIN rail replacement for NEMA/IEC MCC bucket panels.",
        cost_delta_pct=-11.0,
        availability_status="In Stock"
    ),
    CrossReferenceItem(
        id="XREF-005",
        oem_brand="Honeywell Sensing",
        oem_part_number="PX2AN1XX150PSAAX",
        oem_description="Heavy Duty Pressure Transducer 0-150 PSI 4-20mA 1/4\" NPT",
        interchange_brand="WIKA Instrument",
        interchange_sku="A-10-150PSI-420MA-NPT",
        interchange_description="Industrial Pressure Transmitter 0-150 PSI 4-20mA 1/4\" NPT",
        interchange_type="Direct Fit Replacement",
        fit_form_function_score=0.99,
        spec_comparison={
            "Pressure Range": {"oem": "0 to 150 PSI Gauge", "interchange": "0 to 150 PSI Gauge", "match": "EXACT"},
            "Output Signal": {"oem": "4-20 mA 2-Wire", "interchange": "4-20 mA 2-Wire", "match": "EXACT"},
            "Process Connection": {"oem": "1/4\"-18 NPT Male", "interchange": "1/4\"-18 NPT Male", "match": "EXACT"},
            "Accuracy": {"oem": "±0.25% FSO", "interchange": "±0.25% FSO", "match": "EXACT"}
        },
        engineering_notes="Drop-in sensor replacement for hydraulic and compressor monitoring systems.",
        cost_delta_pct=-15.8,
        availability_status="In Stock"
    )
]

class B2BMasterEngine:
    """
    Enterprise B2B Master Data Management, Spec Normalization, Part Cross-Reference,
    ERP PunchOut Cart Synthesis, and Digital Shelf Regulatory Governance.
    """

    @classmethod
    def get_cross_references(cls, query: Optional[str] = None) -> List[CrossReferenceItem]:
        if not query:
            return OEM_CROSS_REFERENCES
        q = query.lower().strip()
        return [
            x for x in OEM_CROSS_REFERENCES
            if q in x.oem_part_number.lower()
            or q in x.oem_brand.lower()
            or q in x.interchange_sku.lower()
            or q in x.interchange_brand.lower()
            or q in x.oem_description.lower()
            or q in x.interchange_description.lower()
        ]

    @classmethod
    def add_cross_reference(cls, item: CrossReferenceItem) -> CrossReferenceItem:
        if not item.id:
            item.id = f"XREF-{len(OEM_CROSS_REFERENCES)+1:03d}"
        OEM_CROSS_REFERENCES.insert(0, item)
        return item

    @classmethod
    def normalize_unit(cls, req: UnitConversionRequest) -> UnitConversionResponse:
        v = req.input_value
        f = req.from_unit.lower().strip()
        t = req.to_unit.lower().strip()
        cat = req.category.lower().strip()
        
        converted = v
        std_format = f"{v} {req.from_unit}"
        unspsc_hint = "UNSPSC Dimension Standard Level 4"

        if cat == "pressure":
            psi_val = v
            if f in ["bar"]: psi_val = v * 14.5038
            elif f in ["kpa"]: psi_val = v * 0.145038
            elif f in ["mpa"]: psi_val = v * 145.038
            elif f in ["inhg"]: psi_val = v * 0.491154

            if t in ["psi"]: converted = psi_val
            elif t in ["bar"]: converted = psi_val / 14.5038
            elif t in ["kpa"]: converted = psi_val / 0.145038
            elif t in ["mpa"]: converted = psi_val / 145.038
            elif t in ["inhg"]: converted = psi_val / 0.491154

            std_format = f"{round(converted, 2)} {req.to_unit.upper()} ({round(psi_val, 1)} PSI)"
            unspsc_hint = "UNSPSC Segment 40 (Fluid Power) - Max Operating Pressure"

        elif cat == "dimension":
            mm_val = v
            if f in ["in", "inch", "inches", '"']: mm_val = v * 25.4
            elif f in ["ft", "feet", "'"]: mm_val = v * 304.8
            elif f in ["cm"]: mm_val = v * 10.0
            elif f in ["m", "meter"]: mm_val = v * 1000.0

            if t in ["mm"]: converted = mm_val
            elif t in ["in", "inch", "inches"]: converted = mm_val / 25.4
            elif t in ["ft", "feet"]: converted = mm_val / 304.8
            elif t in ["cm"]: converted = mm_val / 10.0
            elif t in ["m"]: converted = mm_val / 1000.0

            std_format = f"{round(converted, 3)} {req.to_unit} [{round(mm_val, 1)} mm]"
            unspsc_hint = "UNSPSC Physical Geometry Standard (ISO 80000-3)"

        elif cat == "power":
            kw_val = v
            if f in ["hp", "horsepower"]: kw_val = v * 0.7457
            elif f in ["w", "watts"]: kw_val = v / 1000.0
            elif f in ["btu/hr"]: kw_val = v * 0.000293071

            if t in ["kw"]: converted = kw_val
            elif t in ["hp", "horsepower"]: converted = kw_val / 0.7457
            elif t in ["w"]: converted = kw_val * 1000.0
            elif t in ["btu/hr"]: converted = kw_val / 0.000293071

            std_format = f"{round(converted, 2)} {req.to_unit.upper()} [{round(kw_val, 2)} kW / {round(kw_val / 0.7457, 1)} HP]"
            unspsc_hint = "UNSPSC Segment 26 (Electrical) - Motor Output Rating"

        elif cat == "torque":
            nm_val = v
            if f in ["ft-lbs", "ft-lb"]: nm_val = v * 1.35582
            elif f in ["in-lbs", "in-lb"]: nm_val = v * 0.112985

            if t in ["nm"]: converted = nm_val
            elif t in ["ft-lbs", "ft-lb"]: converted = nm_val / 1.35582
            elif t in ["in-lbs", "in-lb"]: converted = nm_val / 0.112985

            std_format = f"{round(converted, 2)} {req.to_unit} [{round(nm_val, 2)} N·m]"
            unspsc_hint = "UNSPSC Mechanical Torque Specification"

        elif cat == "flow_rate":
            gpm_val = v
            if f in ["lpm", "l/min"]: gpm_val = v * 0.264172
            elif f in ["m3/h", "m3/hr"]: gpm_val = v * 4.40287
            elif f in ["cfm"]: gpm_val = v * 7.48052

            if t in ["gpm"]: converted = gpm_val
            elif t in ["lpm", "l/min"]: converted = gpm_val / 0.264172
            elif t in ["m3/h", "m3/hr"]: converted = gpm_val / 4.40287
            elif t in ["cfm"]: converted = gpm_val / 7.48052

            std_format = f"{round(converted, 2)} {req.to_unit} [{round(gpm_val, 1)} GPM]"
            unspsc_hint = "UNSPSC Fluid Handling Flow Capacity"

        elif cat == "temperature":
            if f in ["c", "°c", "celsius"]:
                if t in ["f", "°f", "fahrenheit"]: converted = (v * 9/5) + 32
                elif t in ["k", "kelvin"]: converted = v + 273.15
            elif f in ["f", "°f", "fahrenheit"]:
                if t in ["c", "°c", "celsius"]: converted = (v - 32) * 5/9
                elif t in ["k", "kelvin"]: converted = ((v - 32) * 5/9) + 273.15
            std_format = f"{round(converted, 1)}°{req.to_unit.upper().replace('°','')}"
            unspsc_hint = "UNSPSC Environmental Operating Range"

        return UnitConversionResponse(
            input_value=v,
            from_unit=req.from_unit,
            to_unit=req.to_unit,
            converted_value=round(converted, 4),
            formatted_result=f"{round(converted, 3)} {req.to_unit}",
            standard_b2b_format=std_format,
            unspsc_attribute_hint=unspsc_hint
        )

    @classmethod
    def generate_punchout_cart(cls, req: PunchoutGenerateRequest) -> PunchoutGenerateResponse:
        products = CatalogStorage.get_all()
        selected_prods: List[EnrichedProduct] = []

        if req.product_ids:
            selected_prods = [p for p in products if p.id in req.product_ids]
        if not selected_prods:
            selected_prods = products[:3]

        discount_multiplier = 0.65 if "Tier 1" in req.customer_tier else 0.78 if "Tier 2" in req.customer_tier else 0.85
        
        now_iso = datetime.datetime.utcnow().strftime("%Y-%m-%dT%H:%M:%S+00:00")
        total_amount = 0.0

        items_data = []
        for i, p in enumerate(selected_prods, 1):
            qty = req.quantities.get(p.id, 2)
            base_price = 120.0 + (sum(ord(c) for c in p.sku) % 850)
            contract_price = round(base_price * discount_multiplier, 2)
            line_total = round(contract_price * qty, 2)
            total_amount += line_total

            items_data.append({
                "line": i,
                "sku": p.sku,
                "title": p.title,
                "brand": p.brand,
                "unspsc": p.taxonomy.unspsc_code or "40151500",
                "uom": "EA",
                "qty": qty,
                "unit_price": contract_price,
                "line_total": line_total,
                "lead_time_days": 3
            })

        total_amount = round(total_amount, 2)

        if req.protocol.lower() == "cxml":
            lines_xml = ""
            for item in items_data:
                lines_xml += f"""    <ItemIn quantity="{item['qty']}">
      <ItemID>
        <SupplierPartID>{item['sku']}</SupplierPartID>
      </ItemID>
      <ItemDetail>
        <UnitPrice>
          <Money currency="{req.currency}">{item['unit_price']:.2f}</Money>
        </UnitPrice>
        <Description xml:lang="en">{item['title']}</Description>
        <UnitOfMeasure>{item['uom']}</UnitOfMeasure>
        <Classification domain="UNSPSC">{item['unspsc']}</Classification>
        <ManufacturerPartID>{item['sku']}</ManufacturerPartID>
        <ManufacturerName>{item['brand']}</ManufacturerName>
        <LeadTime>{item['lead_time_days']}</LeadTime>
      </ItemDetail>
    </ItemIn>\n"""

            payload = f"""<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE cXML SYSTEM "http://xml.cxml.org/schemas/cXML/1.2.040/cXML.dtd">
<cXML timestamp="{now_iso}" payloadID="PUNCHOUT-{uuid.uuid4().hex[:12]}@b2b-gateway.internal">
  <Header>
    <From>
      <Credential domain="NetworkID">
        <Identity>SUPPLIER-B2B-MASTER</Identity>
      </Credential>
    </From>
    <To>
      <Credential domain="NetworkID">
        <Identity>{req.erp_target.upper().replace(' ', '-')}</Identity>
      </Credential>
    </To>
    <Sender>
      <Credential domain="NetworkID">
        <Identity>B2B-ENTERPRISE-GATEWAY</Identity>
        <SharedSecret>COMMERCE-B2B-KEY-2026</SharedSecret>
      </Credential>
      <UserAgent>OmniData Enterprise Master MDM v3.5</UserAgent>
    </Sender>
  </Header>
  <Message>
    <PunchOutOrderMessage>
      <BuyerCookie>{req.buyer_cookie}</BuyerCookie>
      <PunchOutOrderMessageHeader operationAllowed="create">
        <Total>
          <Money currency="{req.currency}">{total_amount:.2f}</Money>
        </Total>
      </PunchOutOrderMessageHeader>
{lines_xml.rstrip()}
    </PunchOutOrderMessage>
  </Message>
</cXML>"""
            mime = "application/xml"

        else:
            lines_oci = []
            for item in items_data:
                idx = item['line']
                lines_oci.append(f"NEW_ITEM-DESCRIPTION[{idx}]={item['title']}")
                lines_oci.append(f"NEW_ITEM-MATNR[{idx}]={item['sku']}")
                lines_oci.append(f"NEW_ITEM-QUANTITY[{idx}]={item['qty']}")
                lines_oci.append(f"NEW_ITEM-UNIT[{idx}]={item['uom']}")
                lines_oci.append(f"NEW_ITEM-PRICE[{idx}]={item['unit_price']:.2f}")
                lines_oci.append(f"NEW_ITEM-PRICEUNIT[{idx}]=1")
                lines_oci.append(f"NEW_ITEM-CURRENCY[{idx}]={req.currency}")
                lines_oci.append(f"NEW_ITEM-LEADTIME[{idx}]={item['lead_time_days']}")
                lines_oci.append(f"NEW_ITEM-VENDORMAT[{idx}]={item['sku']}")
                lines_oci.append(f"NEW_ITEM-MANUFACTCODE[{idx}]={item['brand']}")
                lines_oci.append(f"NEW_ITEM-MATGROUP[{idx}]={item['unspsc']}")
                lines_oci.append(f"NEW_ITEM-EXT_QUOTE_ID[{idx}]=QUOTE-{uuid.uuid4().hex[:8].upper()}")

            payload = "\n".join(lines_oci)
            mime = "text/plain"

        return PunchoutGenerateResponse(
            protocol=req.protocol.upper(),
            erp_target=req.erp_target,
            total_amount=total_amount,
            currency=req.currency,
            line_item_count=len(items_data),
            payload_content=payload,
            mime_type=mime,
            created_at=now_iso
        )

    @classmethod
    def run_compliance_audit(cls) -> List[ComplianceAuditItem]:
        products = CatalogStorage.get_all()
        results: List[ComplianceAuditItem] = []

        for p in products:
            t1_pass = bool(p.sku and p.title and p.brand and p.taxonomy.unspsc_code)
            t1_status = "PASS" if t1_pass else "WARNING"

            attr_count = len(p.attributes)
            t2_status = "PASS" if attr_count >= 5 else "WARNING" if attr_count >= 3 else "FAIL"

            has_certs = any("cert" in k.lower() or "iso" in str(v.value).lower() or "ce" in str(v.value).lower() for k, v in p.attributes.items())
            t3_status = "PASS" if has_certs else "WARNING"

            score = int((p.health_score * 0.4) + (p.completeness_score * 0.35) + (p.accuracy_score * 0.25))

            rohs = "Compliant (2015/863/EU)" if ("Pumps" in p.taxonomy.primary_category or "Electrical" in p.taxonomy.primary_category) else "Exempt"
            reach = "SVHC Free (<0.1% w/w)"
            prop65 = "Safe Harbor - No Warning Required" if p.brand != "Generic" else "Chemical Exposure Warning (Lead / Phthalates)"
            needs_sds = "Fluid" in p.taxonomy.primary_category or "Chemical" in p.title
            
            action_items = []
            if not p.taxonomy.unspsc_code:
                action_items.append("Assign validated UNSPSC v26.0 code")
            if attr_count < 5:
                action_items.append(f"Enrich minimum 5 engineering specifications (currently {attr_count})")
            if not p.bullet_points:
                action_items.append("Generate 5 B2B feature highlight bullet points")
            if not action_items:
                action_items.append("All Level 3 Digital Shelf gates verified")

            results.append(ComplianceAuditItem(
                product_id=p.id,
                sku=p.sku,
                title=p.title,
                brand=p.brand,
                tier1_core_status=t1_status,
                tier2_specs_status=t2_status,
                tier3_regulatory_status=t3_status,
                digital_shelf_readiness_score=score,
                rohs_status=rohs,
                reach_svhc_status=reach,
                prop65_warning=prop65,
                osha_sds_required=needs_sds,
                sds_sheet_attached=True if needs_sds else False,
                country_of_origin="United States (USMCA Compliant)" if "CR" in p.sku or "FSV" in p.sku else "Germany (CE / TUV Certified)",
                action_items=action_items
            ))

        return results
