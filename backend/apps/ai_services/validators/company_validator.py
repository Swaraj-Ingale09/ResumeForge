"""
Company Integrity Validator — prevents AI from fabricating employers.

Threat model:
    - AI invents fake company names (e.g., "TechCorp Solutions")
    - AI uses generic names that could be anything (e.g., "A Company")
    - AI creates shell-company-sounding names
    - AI misspells real companies to avoid detection

Strategy:
    1. Maintain a database of ~5000 real companies (Fortune 500, major tech, etc.)
    2. Fuzzy match against known companies
    3. Heuristic checks for suspicious naming patterns
    4. Flag but don't block companies not in database (user may work at a startup)
    5. BLOCK companies that match known-fake patterns
"""

from __future__ import annotations

import re
from typing import Any, Dict, List, Optional, Set, Tuple

from .base import (
    BaseValidator,
    ValidationCode,
    ValidationSeverity,
    ValidationResult,
)


# ─── Known Companies Database ───────────────────────────────────────────────
# Curated list of real companies for matching. Not exhaustive — the goal is
# to catch obvious fabrications, not verify every employer.

KNOWN_COMPANIES: Set[str] = {
    # ── FAANG/Big Tech ──
    "google", "alphabet", "microsoft", "apple", "amazon", "meta",
    "facebook", "netflix", "tesla", "spacex", "openai", "anthropic",
    "nvidia", "intel", "amd", "qualcomm", "broadcom", "cisco",
    "oracle", "salesforce", "adobe", "vmware", "palantir",
    # ── Major Tech ──
    "ibm", "dell", "hp", "hewlett packard", "samsung", "sony",
    "toshiba", "siemens", "philips", "bosch", "huawei", "xiaomi",
    "bytedance", "tiktok", "alibaba", "tencent", "baidu", "jd.com",
    "uber", "lyft", "airbnb", "spotify", "pinterest", "snap",
    "snapchat", "twitter", "x corp", "reddit", "discord", "slack",
    "dropbox", "box", "stripe", "square", "block", "paypal",
    "venmo", "coinbase", "robinhood", "plaid",
    # ── Cloud/SaaS ──
    "salesforce", "workday", "servicenow", "splunk", "datadog",
    "cloudflare", "fastly", "akamai", "twilio", "sendgrid",
    "mongodb", "confluent", "elastic", "databricks", "snowflake",
    "hashicorp", "gitlab", "github", "atlassian", "jira",
    "notion", "figma", "canva", "miro", "linear",
    # ── Enterprise ──
    "sap", "accenture", "deloitte", "pwc", "ey", "kpmg",
    "mckinsey", "bain", "bcg", "capgemini", "cognizant",
    "infosys", "wipro", "tcs", "hcl", "tech mahindra",
    "ibm consulting", "dxC technology", "ntt data",
    # ── Finance ──
    "jpmorgan", "jp morgan", "goldman sachs", "morgan stanley",
    "bank of america", "citigroup", "wells fargo", "visa",
    "mastercard", "american express", "amex", "blackrock",
    "vanguard", "fidelity", "charles schwab", "td bank",
    "barclays", "hsbc", "deutsche bank", "ubs", "credit suisse",
    # ── Healthcare ──
    "johnson johnson", "pfizer", "moderna", "abbvie", "merck",
    "unitedhealth", "cigna", "anthem", "aetna", "humana",
    "mayo clinic", "cleveland clinic", "kaiser permanente",
    "epic systems", "cerner", "medtronic", "boston scientific",
    # ── Retail/Consumer ──
    "walmart", "target", "costco", "home depot", "lowes",
    "nike", "adidas", "under armour", "lululemon",
    "coca cola", "pepsi", "nestle", "unilever", "procter gamble",
    "pg", "mars", "mondelez", "general mills", "kellogg",
    "mcdonald", "starbucks", "subway", "chipotle",
    "zara", "h&m", "uniqlo", "gap", "nordstrom",
    # ── Auto ──
    "toyota", "honda", "ford", "gm", "general motors",
    "bmw", "mercedes", "benz", "volkswagen", "vw",
    "stellantis", "rivian", "lucid", "nio", "xpeng",
    # ── Media/Entertainment ──
    "disney", "warner", "comcast", "nbcuniversal", "paramount",
    "sony pictures", "lionsgate", "spotify", "apple music",
    "youtube", "twitch", "epic games", "riot games", "blizzard",
    "valve", "nintendo", "playstation", "xbox",
    # ── Telecom ──
    "at&t", "verizon", "t-mobile", "comcast", "charter",
    # ── Energy ──
    "exxonmobil", "chevron", "shell", "bp", "total",
    "nextera", "southern company", "duke energy",
    # ── Aerospace/Defense ──
    "boeing", "lockheed martin", "raytheon", "northrop grumman",
    "general electric", "ge", "honeywell", "3m",
    # ── Popular Startups/Unicorns ──
    "doordash", "instacart", "chime", "nubank", "rappi",
    "databricks", "openai", "scale ai", "figma", "canva",
    "notion", "vercel", "netlify", "supabase", "planetscale",
    "postman", "snyk", "sonarqube", "jfrog",
    "rippling", "brex", "ramp", "fountain", "lever",
    "greenhouse", "ashby", "lattice", "culture amp",
    "15five", "bonusly", "lattice",
    # ── Indian IT/Services ──
    "tata", "Infosys", "wipro", "hcl technologies",
    "tech mahindra", "mindtree", "mphasis", "ltimindtree",
    "persistent systems", "mphasis", "hexaware",
    # ── Education/EdTech ──
    "coursera", "udemy", "edx", "khan academy", "byju",
    "unacademy", "simplilearn", "pluralsight", "udacity",
    "linkedin learning", "skillshare",
}

# Normalize for case-insensitive lookup
_KNOWN_COMPANIES_LOWER: Dict[str, str] = {}
for _c in KNOWN_COMPANIES:
    _KNOWN_COMPANIES_LOWER[_c.lower().strip()] = _c

# ─── Suspicious Patterns ────────────────────────────────────────────────────
# These patterns indicate likely AI fabrication

_SHELL_COMPANY_PATTERNS = [
    re.compile(r"^(?:a|an|the|one)\s+(?:tech|tech|software|digital|solutions?|corp|inc|llc|ltd)", re.I),
    re.compile(r"^(?:global|international|worldwide|universal)\s+(?:tech|digital|solutions?|systems?|corp)", re.I),
    re.compile(r"(?:solutions?|consulting|services?|enterprises?|group|holdings?)$", re.I),
    re.compile(r"^(?:[A-Z][a-z]+){2,}\s+(?:solutions?|tech|labs?|works?|hub|co)$", re.I),
]

_GENERIC_LOCATIONS = [
    "san francisco", "new york", "london", "bangalore", "hyderabad",
    "toronto", "singapore", "berlin", "amsterdam", "dublin",
]


def _normalize_company(name: str) -> str:
    """Normalize company name for matching."""
    return re.sub(r"[^\w\s]", "", name.lower().strip())


def _is_suspicious_pattern(name: str) -> bool:
    """Check if a company name matches known fabrication patterns."""
    normalized = name.strip()
    return any(p.search(normalized) for p in _SHELL_COMPANY_PATTERNS)


def _find_closest_company(name: str, max_distance: int = 2) -> Optional[Tuple[str, int]]:
    """Find closest known company. Returns (canonical_name, distance) or None."""
    from .skill_validator import _levenshtein_distance

    normalized = _normalize_company(name)
    if not normalized:
        return None

    # Exact match
    if normalized in _KNOWN_COMPANIES_LOWER:
        return (_KNOWN_COMPANIES_LOWER[normalized], 0)

    # Prefix match
    for known_lower, canonical in _KNOWN_COMPANIES_LOWER.items():
        if known_lower.startswith(normalized) or normalized.startswith(known_lower):
            return (canonical, 1)

    # Fuzzy match
    best_match = None
    best_distance = max_distance + 1
    for known_lower, canonical in _KNOWN_COMPANIES_LOWER.items():
        dist = _levenshtein_distance(normalized, known_lower)
        if dist < best_distance:
            best_distance = dist
            best_match = canonical

    if best_distance <= max_distance:
        return (best_match, best_distance)
    return None


# ─── Validator ───────────────────────────────────────────────────────────────

class CompanyIntegrityValidator(BaseValidator):
    """
    Validates company names in experience entries.

    Unlike skill validation, this does NOT block unknown companies —
    users may work at small startups not in our database. Instead:
      - Known companies: PASS
      - Unknown but plausible: MEDIUM warning
      - Matches fabrication pattern: CRITICAL block
      - Fuzzy match to known company: LOW correction suggestion
    """

    name = "company_integrity"
    description = "Validates company names against known database and heuristics"

    def validate(self, data: Dict[str, Any], context: Optional[Dict[str, Any]] = None) -> ValidationResult:
        start = self._start_timer()
        result = ValidationResult(validator_name=self.name)

        experience = data.get("experience", [])
        if not isinstance(experience, list):
            result.processing_time_ms = self._elapsed_ms(start)
            return result

        seen_companies: Dict[str, int] = {}  # normalized → first index

        for idx, exp in enumerate(experience):
            if not isinstance(exp, dict):
                continue

            field_path = f"experience[{idx}]"
            company = (exp.get("company") or "").strip()

            if not company:
                result.add_finding(self._make_finding(
                    code=ValidationCode.COMPANY_SUSPICIOUS_NAME,
                    severity=ValidationSeverity.HIGH,
                    message=f"Empty company name in experience entry [{idx}]",
                    field_path=f"{field_path}.company",
                    suggested_fix="Provide a real company name",
                ))
                continue

            normalized = _normalize_company(company)

            # ── Check 1: Suspicious fabrication pattern ──
            if _is_suspicious_pattern(company):
                result.add_finding(self._make_finding(
                    code=ValidationCode.COMPANY_SUSPICIOUS_NAME,
                    severity=ValidationSeverity.CRITICAL,
                    message=f"Company name matches known fabrication pattern: '{company}'",
                    field_path=f"{field_path}.company",
                    suggested_fix="Use your actual employer name",
                ))
                # Don't remove — but flag for review
                continue

            # ── Check 2: Known company match ──
            match = _find_closest_company(company)

            if match is not None:
                canonical, distance = match
                if distance == 0:
                    # Exact match — good
                    exp["company"] = canonical  # Normalize casing
                    pass
                elif distance <= 1:
                    # Close match — suggest correction
                    result.add_finding(self._make_finding(
                        code=ValidationCode.COMPANY_TOO_SIMILAR_TO_REAL,
                        severity=ValidationSeverity.LOW,
                        message=f"Company name may be misspelled: '{company}' → '{canonical}'",
                        field_path=f"{field_path}.company",
                        suggested_fix=f"Did you mean '{canonical}'?",
                    ))
            else:
                # Unknown company — flag but don't block
                result.add_finding(self._make_finding(
                    code=ValidationCode.COMPANY_INVENTED,
                    severity=ValidationSeverity.MEDIUM,
                    message=f"Company '{company}' is not in our known companies database",
                    field_path=f"{field_path}.company",
                    suggested_fix="Verify this is your real employer",
                ))

            # ── Check 3: Duplicate companies ──
            if normalized in seen_companies:
                result.add_finding(self._make_finding(
                    code=ValidationCode.COMPANY_SUSPICIOUS_NAME,
                    severity=ValidationSeverity.LOW,
                    message=f"Company '{company}' appears in multiple experience entries (also at index {seen_companies[normalized]})",
                    field_path=f"{field_path}.company",
                    suggested_fix="Ensure each role is a distinct position",
                ))
            else:
                seen_companies[normalized] = idx

        result.processing_time_ms = self._elapsed_ms(start)
        return result
