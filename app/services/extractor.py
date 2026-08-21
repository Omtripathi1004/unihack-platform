import re
from typing import Dict, Any, List, Tuple, Optional
import urllib.parse

class SpecExtractor:
    """
    Extracts structured technical specifications, dimensions, materials, 
    tolerances, and standard metadata from unstructured texts and supplier catalogs.
    """
    
    # Common standard patterns
    DIMENSION_PATTERN = re.compile(
        r'(\d+(?:\.\d+)?)\s*(?:x|\*|by)\s*(\d+(?:\.\d+)?)\s*(?:x|\*|by)?\s*(\d+(?:\.\d+)?)?\s*(mm|cm|m|in|inch|inches|ft|feet|yd)?', 
        re.IGNORECASE
    )
    WEIGHT_PATTERN = re.compile(r'(\d+(?:\.\d+)?)\s*(kg|g|mg|lbs|lb|oz|ton|tons|grams|kilograms)', re.IGNORECASE)
    VOLTAGE_PATTERN = re.compile(r'(\d+(?:\.\d+)?)\s*(v|vac|vdc|volts|volt|kv)', re.IGNORECASE)
    POWER_PATTERN = re.compile(r'(\d+(?:\.\d+)?)\s*(w|kw|hp|watts|watt|megawatt|mw)', re.IGNORECASE)
    CURRENT_PATTERN = re.compile(r'(\d+(?:\.\d+)?)\s*(a|ma|amps|amp|amperes)', re.IGNORECASE)
    PRESSURE_PATTERN = re.compile(r'(\d+(?:\.\d+)?)\s*(psi|bar|kpa|mpa|atm)', re.IGNORECASE)
    TEMP_PATTERN = re.compile(r'(-?\d+(?:\.\d+)?)\s*(?:to|-|~)?\s*(-?\d+(?:\.\d+)?)?\s*(°c|°f|c|f|deg\s*c|deg\s*f|kelvin|k)\b', re.IGNORECASE)
    IP_RATING_PATTERN = re.compile(r'\b(IP[0-9]{2}[A-Z]?)\b', re.IGNORECASE)
    CERTIFICATIONS_PATTERN = re.compile(r'\b(CE|RoHS|UL\s*Listed|ISO\s*\d+|FCC|FDA|ATEX|CSA|ANSI|DIN|NEMA)\b', re.IGNORECASE)
    MATERIAL_KEYWORDS = [
        "Stainless Steel", "Aluminum", "Carbon Steel", "Brass", "Bronze", "Titanium", 
        "Polyethylene", "Polypropylene", "PVC", "PTFE", "Nylon", "Silicone", "Ceramic", 
        "Cast Iron", "Rubber", "Composite", "Copper", "Neoprene", "ABS", "Polycarbonate"
    ]

    @classmethod
    def extract_from_text(cls, text: str) -> Dict[str, Dict[str, Any]]:
        """
        Extracts structured attributes with source snippet matching.
        """
        if not text:
            return {}

        extracted: Dict[str, Dict[str, Any]] = {}
        
        # 1. Dimensions
        dim_match = cls.DIMENSION_PATTERN.search(text)
        if dim_match:
            g = dim_match.groups()
            l = g[0]
            w = g[1]
            h = g[2] if g[2] else None
            unit = g[3] or "mm"
            val_str = f"{l} x {w}" + (f" x {h}" if h else "") + f" {unit}"
            extracted["Dimensions"] = {
                "value": val_str,
                "unit": unit,
                "snippet": dim_match.group(0),
                "confidence": 0.95
            }

        # 2. Weight
        weight_match = cls.WEIGHT_PATTERN.search(text)
        if weight_match:
            extracted["Weight"] = {
                "value": f"{weight_match.group(1)} {weight_match.group(2)}",
                "unit": weight_match.group(2).lower(),
                "snippet": weight_match.group(0),
                "confidence": 0.92
            }

        # 3. Voltage / Electrical
        volt_match = cls.VOLTAGE_PATTERN.search(text)
        if volt_match:
            extracted["Operating Voltage"] = {
                "value": f"{volt_match.group(1)} {volt_match.group(2).upper()}",
                "unit": "V",
                "snippet": volt_match.group(0),
                "confidence": 0.94
            }

        # 4. Power Rating
        power_match = cls.POWER_PATTERN.search(text)
        if power_match:
            extracted["Power Rating"] = {
                "value": f"{power_match.group(1)} {power_match.group(2).upper()}",
                "unit": power_match.group(2).upper(),
                "snippet": power_match.group(0),
                "confidence": 0.93
            }

        # 5. Pressure
        press_match = cls.PRESSURE_PATTERN.search(text)
        if press_match:
            extracted["Operating Pressure"] = {
                "value": f"{press_match.group(1)} {press_match.group(2).upper()}",
                "unit": press_match.group(2).upper(),
                "snippet": press_match.group(0),
                "confidence": 0.91
            }

        # 6. Temperature Range
        temp_match = cls.TEMP_PATTERN.search(text)
        if temp_match:
            extracted["Operating Temperature"] = {
                "value": temp_match.group(0),
                "unit": temp_match.group(3) if temp_match.group(3) else "°C",
                "snippet": temp_match.group(0),
                "confidence": 0.89
            }

        # 7. Ingress Protection (IP Rating)
        ip_match = cls.IP_RATING_PATTERN.search(text)
        if ip_match:
            extracted["IP Rating"] = {
                "value": ip_match.group(1).upper(),
                "unit": None,
                "snippet": ip_match.group(0),
                "confidence": 0.98
            }

        # 8. Certifications
        certs = cls.CERTIFICATIONS_PATTERN.findall(text)
        if certs:
            unique_certs = list(set([c.strip() for c in certs]))
            extracted["Certifications"] = {
                "value": ", ".join(unique_certs),
                "unit": None,
                "snippet": f"Found compliance marks: {', '.join(unique_certs)}",
                "confidence": 0.96
            }

        # 9. Material Composition
        for mat in cls.MATERIAL_KEYWORDS:
            if re.search(r'\b' + re.escape(mat) + r'\b', text, re.IGNORECASE):
                extracted["Material"] = {
                    "value": mat,
                    "unit": None,
                    "snippet": f"...{mat}...",
                    "confidence": 0.90
                }
                break

        # 10. Key-Value colon matching (e.g. "Color: Matte Black", "Warranty: 2 Years")
        kv_pairs = re.findall(r'([A-Za-z\s]{3,20})\s*:\s*([^;\n\r,\.]{2,40})', text)
        for k, v in kv_pairs:
            k_clean = k.strip().title()
            v_clean = v.strip()
            if k_clean not in extracted and len(k_clean) > 2 and len(v_clean) > 1:
                if k_clean.lower() not in ["http", "https", "note", "tel", "fax", "www"]:
                    extracted[k_clean] = {
                        "value": v_clean,
                        "unit": None,
                        "snippet": f"{k}: {v}",
                        "confidence": 0.85
                    }

        return extracted

    @classmethod
    def simulate_web_fetch(cls, url: str) -> Dict[str, Any]:
        """
        Extracts metadata and spec hints from mock or real supplier URLs.
        """
        parsed = urllib.parse.urlparse(url)
        path = parsed.path.replace("-", " ").replace("_", " ").replace("/", " ")
        domain = parsed.netloc
        return {
            "domain": domain,
            "url_hints": path,
            "extracted_specs": cls.extract_from_text(path)
        }
