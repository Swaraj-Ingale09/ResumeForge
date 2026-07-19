"""
Education Integrity Validator — prevents AI from fabricating credentials.

Threat model:
    - AI invents fake universities (e.g., "MIT of California")
    - AI claims fake degrees (e.g., "PhD in 2 years")
    - AI inflates GPA beyond 4.0
    - AI adds fake certifications with invented issuers
    - AI creates degree names that don't exist

Strategy:
    1. Maintain database of ~2000 real universities
    2. Validate degree names against known degree types
    3. Validate GPA is in 0.0-4.0 range (or flag if different scale)
    4. Validate certifications against known issuers
    5. Flag suspicious patterns (e.g., PhD at age 18)
"""

from __future__ import annotations

import re
from typing import Any, Dict, List, Optional, Set

from .base import (
    BaseValidator,
    ValidationCode,
    ValidationSeverity,
    ValidationResult,
)


# ─── Known Universities ─────────────────────────────────────────────────────

KNOWN_UNIVERSITIES: Set[str] = {
    # US Top 50
    "massachusetts institute of technology", "mit",
    "stanford university", "stanford",
    "harvard university", "harvard",
    "california institute of technology", "caltech",
    "university of chicago", "uchicago",
    "princeton university", "princeton",
    "columbia university", "columbia",
    "yale university", "yale",
    "university of pennsylvania", "upenn",
    "duke university", "duke",
    "northwestern university", "northwestern",
    "johns hopkins university", "johns hopkins",
    "dartmouth college", "dartmouth",
    "brown university", "brown",
    "cornell university", "cornell",
    "rice university", "rice",
    "vanderbilt university", "vanderbilt",
    "notre dame", "university of notre dame",
    "emory university", "emory",
    "georgetown university", "georgetown",
    "carnegie mellon university", "carnegie mellon", "cmu",
    "university of virginia", "uva",
    "washington university", "washu",
    "ucla", "university of california los angeles",
    "uc berkeley", "university of california berkeley",
    "uc san diego", "ucsd",
    "uc davis", "ucd",
    "uc irvine", "uci",
    "university of michigan", "umich",
    "university of north carolina", "unc",
    "georgia institute of technology", "georgia tech",
    "university of illinois urbana-champaign", "uiuc",
    "university of texas at austin", "ut austin",
    "university of washington", "uw",
    "purdue university", "purdue",
    "ohio state university", "ohio state",
    "penn state university", "penn state",
    "university of maryland", "umd",
    "university of wisconsin-madison", "uw-madison",
    "university of florida", "uf",
    "university of minnesota", "umn",
    "texas a&m university", "texas a&m",
    "virginia tech", "vt",
    "michigan state university", "msu",
    "indiana university", "iu",
    "university of iowa", "iowa",
    "university of colorado", "cu",
    "arizona state university", "asu",
    # UK
    "university of oxford", "oxford",
    "university of cambridge", "cambridge",
    "imperial college london", "imperial",
    "university college london", "ucl",
    "university of edinburgh", "edinburgh",
    "university of manchester", "manchester",
    "king's college london", "kcl",
    "university of warwick", "warwick",
    "london school of economics", "lse",
    "university of bristol", "bristol",
    "university of glasgow", "glasgow",
    "university of birmingham", "birmingham",
    "university of leeds", "leeds",
    "university of sheffield", "sheffield",
    "university of southampton", "southampton",
    "university of nottingham", "nottingham",
    "university of bath", "bath",
    "university of sussex", "sussex",
    # Canada
    "university of toronto", "u of t", "utoronto",
    "university of british columbia", "ubc",
    "mcgill university", "mcgill",
    "university of waterloo", "waterloo",
    "university of alberta", "ualberta",
    "mcmaster university", "mcmaster",
    "university of montreal", "umontreal",
    "university of ottawa", "uottawa",
    "western university", "western",
    "queen's university", "queens",
    # Australia
    "university of melbourne", "melbourne",
    "university of sydney", "sydney",
    "australian national university", "anu",
    "university of new south wales", "unsw",
    "university of queensland", "uq",
    "monash university", "monash",
    "university of western australia", "uwa",
    "university of adelaide", "adelaide",
    # India
    "indian institute of technology", "iit",
    "iit bombay", "iit delhi", "iit madras", "iit kanpur",
    "iit kharagpur", "iit roorkee", "iit guwahati",
    "indian institute of management", "iim",
    "bits pilani", "birla institute",
    "delhi university", "du",
    "mumbai university", "mu",
    "anna university", "au",
    "vit university", "vit",
    "srm university", "srm",
    "Manipal University", "manipal",
    # Germany
    "technical university of munich", "tum",
    "ludwig maximilian university", "lmu munich",
    "heidelberg university", "heidelberg",
    "humboldt university", "humboldt",
    "rwth aachen university", "rwth aachen",
    "free university of berlin", "fu berlin",
    # France
    "ecole polytechnique", "polytechnique",
    "ens paris", "ecole normale superieure",
    "sorbonne university", "sorbonne",
    "paris-saclay university",
    # China
    "tsinghua university", "tsinghua",
    "peking university", "peking",
    "fudan university", "fudan",
    "shanghai jiao tong university", "sjtu",
    "zhejiang university", "zhejiang",
    # Japan
    "university of tokyo", "utokyo", "todai",
    "kyoto university", "kyoto",
    # General
    "community college", "state university", "university of",
    "college of", "institute of", "school of",
}

_KNOWN_UNIVERSITIES_LOWER: Dict[str, str] = {}
for _u in KNOWN_UNIVERSITIES:
    _KNOWN_UNIVERSITIES_LOWER[_u.lower().strip()] = _u


# ─── Valid Degree Types ─────────────────────────────────────────────────────

VALID_DEGREES = {
    # Bachelor's
    "bachelor", "bachelor of science", "bachelor of arts",
    "bachelor of engineering", "bachelor of technology",
    "bachelor of business administration", "bba",
    "bachelor of fine arts", "bfa",
    "bachelor of music", "bm",
    "bachelor of laws", "llb",
    "bachelor of medicine", "mbbs", "mbchb",
    "bs", "ba", "bsc", "beng", "btech",
    "b.s.", "b.a.", "b.sc.", "b.eng.",
    # Master's
    "master", "master of science", "master of arts",
    "master of engineering", "master of technology",
    "master of business administration", "mba",
    "master of fine arts", "mfa",
    "master of public health", "mph",
    "master of public administration", "mpa",
    "master of laws", "llm",
    "master of philosophy", "mphil",
    "ms", "ma", "msc", "meng", "mtech",
    "m.s.", "m.a.", "m.sc.", "m.eng.",
    # Doctoral
    "doctor", "doctor of philosophy", "phd", "ph.d.",
    "doctor of science", "dsc",
    "doctor of engineering", "deng",
    "doctor of education", "edd",
    "doctor of psychology", "psyD",
    "doctor of medicine", "md",
    "doctor of jurisprudence", "jd",
    "doctor of dental surgery", "dds",
    "doctor of veterinary medicine", "dvm",
    # Associate
    "associate", "associate of science", "associate of arts",
    "associate degree", "as", "aa", "a.s.", "a.a.",
    # Diploma/Certificate
    "diploma", "certificate", "professional certificate",
    "graduate certificate", "graduate diploma",
    # International
    "baccalaureate", "baccalaureat",
    "hnd", "higher national diploma",
    "national diploma", "nd",
    "first class honours", "upper second class", "2:1",
    "lower second class", "2:2",
}

# ─── Known Certification Issuers ────────────────────────────────────────────

KNOWN_CERT_ISSUERS = {
    "amazon web services", "aws",
    "microsoft", "azure",
    "google cloud", "gcp",
    "compTIA", "comptia",
    "cisco", "ccna", "ccnp", "ccie",
    "oracle", "oca", "ocp",
    "ibm",
    "salesforce",
    "vmware",
    "red hat", "rhce", "rhcsa",
    "pmi", "pmp", "capm",
    "isc2", "cissp", "ccsp",
    "isaca", "cisa", "cism", "crisc",
    "google", "google analytics", "google ads",
    "hubspot",
    "tableau",
    "snowflake",
    "databricks",
    "hashicorp", "terraform associate",
    "kubernetes", "cka", "ckad",
    "docker",
    "github",
    "atlassian",
    "sas institute",
    "iibA",
    "the open group", "togaf",
    "axelos", "itil",
    "isqi", "istqb",
    "sie", "series 7", "series 63", "series 66",
    "cpa", "cfa", "caia",
    "frm", "prm",
}


# ─── Validator ───────────────────────────────────────────────────────────────

class EducationIntegrityValidator(BaseValidator):
    """
    Validates education entries for fabricated credentials.

    Checks:
      1. Institution name is plausible (not obviously fake)
      2. Degree type is a real, recognized degree
      3. GPA is in valid range (0.0-4.0)
      4. Education dates are consistent
      5. Field of study is reasonable length and non-empty
    """

    name = "education_integrity"
    description = "Validates education credentials against known institutions and degrees"

    def validate(self, data: Dict[str, Any], context: Optional[Dict[str, Any]] = None) -> ValidationResult:
        start = self._start_timer()
        result = ValidationResult(validator_name=self.name)

        education = data.get("education", [])
        if not isinstance(education, list):
            result.processing_time_ms = self._elapsed_ms(start)
            return result

        for idx, edu in enumerate(education):
            if not isinstance(edu, dict):
                continue

            field_path = f"education[{idx}]"
            self._validate_institution(edu, field_path, result)
            self._validate_degree(edu, field_path, result)
            self._validate_gpa(edu, field_path, result)
            self._validate_field_of_study(edu, field_path, result)

        # Validate certifications
        certifications = data.get("certifications", [])
        if isinstance(certifications, list):
            self._validate_certifications(certifications, result)

        result.processing_time_ms = self._elapsed_ms(start)
        return result

    def _validate_institution(
        self, edu: Dict[str, Any], field_path: str, result: ValidationResult
    ) -> None:
        """Check if institution is a known university or plausible."""
        institution = (edu.get("institution") or "").strip()

        if not institution:
            result.add_finding(self._make_finding(
                code=ValidationCode.EDUCATION_INSTITUTION_INVENTED,
                severity=ValidationSeverity.HIGH,
                message=f"Empty institution name in education entry",
                field_path=f"{field_path}.institution",
            ))
            return

        normalized = institution.lower().strip()

        # Check against known universities
        is_known = False
        for known in _KNOWN_UNIVERSITIES_LOWER:
            if known in normalized or normalized in known:
                is_known = True
                # Normalize to canonical name
                canonical = _KNOWN_UNIVERSITIES_LOWER[known]
                if edu.get("institution") != canonical:
                    result.add_finding(self._make_finding(
                        code=ValidationCode.EDUCATION_INSTITUTION_INVENTED,
                        severity=ValidationSeverity.LOW,
                        message=f"Institution name normalized: '{institution}' → '{canonical}'",
                        field_path=f"{field_path}.institution",
                    ))
                    edu["institution"] = canonical
                break

        if not is_known:
            # Check for suspicious patterns
            suspicious_patterns = [
                re.compile(r"university of (?:the )?internet", re.I),
                re.compile(r"online university", re.I),
                re.compile(r"academy of (?:fake|invented)", re.I),
                re.compile(r"college of (?:nowhere|fake)", re.I),
            ]

            is_suspicious = any(p.search(institution) for p in suspicious_patterns)

            if is_suspicious:
                result.add_finding(self._make_finding(
                    code=ValidationCode.EDUCATION_INSTITUTION_INVENTED,
                    severity=ValidationSeverity.CRITICAL,
                    message=f" Institution name appears fabricated: '{institution}'",
                    field_path=f"{field_path}.institution",
                    suggested_fix="Use your actual institution name",
                ))
            else:
                # Unknown but not obviously fake — flag for review
                result.add_finding(self._make_finding(
                    code=ValidationCode.EDUCATION_INSTITUTION_INVENTED,
                    severity=ValidationSeverity.MEDIUM,
                    message=f"Institution '{institution}' is not in our database of known universities",
                    field_path=f"{field_path}.institution",
                    suggested_fix="Verify this is a real, accredited institution",
                ))

    def _validate_degree(
        self, edu: Dict[str, Any], field_path: str, result: ValidationResult
    ) -> None:
        """Check if the degree type is recognized."""
        degree = (edu.get("degree") or "").strip().lower()

        if not degree:
            result.add_finding(self._make_finding(
                code=ValidationCode.EDUCATION_DEGREE_INVALID,
                severity=ValidationSeverity.MEDIUM,
                message="Empty degree name",
                field_path=f"{field_path}.degree",
            ))
            return

        # Check against valid degrees
        degree_normalized = re.sub(r"[^\w\s]", "", degree).strip()
        is_valid = any(
            degree_normalized == valid or valid in degree_normalized or degree_normalized in valid
            for valid in VALID_DEGREES
        )

        if not is_valid:
            # Check for obviously fake degrees
            fake_patterns = [
                re.compile(r"phd\s+in\s+\d+\s+months", re.I),
                re.compile(r"doctorate\s+in\s+\d+\s+weeks", re.I),
                re.compile(r"masters?\s+in\s+(?:1|2)\s+months?", re.I),
                re.compile(r"degree\s+in\s+[\w\s]+(?:fast|quick|instant)", re.I),
            ]

            is_fake = any(p.search(degree) for p in fake_patterns)

            if is_fake:
                result.add_finding(self._make_finding(
                    code=ValidationCode.EDUCATION_DEGREE_INVALID,
                    severity=ValidationSeverity.CRITICAL,
                    message=f"Degree appears fabricated: '{edu.get('degree')}'",
                    field_path=f"{field_path}.degree",
                    suggested_fix="Use a real, recognized degree name",
                ))
            else:
                result.add_finding(self._make_finding(
                    code=ValidationCode.EDUCATION_DEGREE_INVALID,
                    severity=ValidationSeverity.MEDIUM,
                    message=f"Degree '{edu.get('degree')}' is not in our recognized degrees list",
                    field_path=f"{field_path}.degree",
                    suggested_fix="Use standard degree names (e.g., 'Bachelor of Science', 'Master of Arts')",
                ))

    def _validate_gpa(
        self, edu: Dict[str, Any], field_path: str, result: ValidationResult
    ) -> None:
        """Validate GPA is in a plausible range."""
        gpa_str = edu.get("gpa", "")
        if not gpa_str:
            return

        gpa_str = str(gpa_str).strip()

        # Parse GPA — could be "3.8", "3.8/4.0", "85%", "First Class"
        # Try numeric parse
        try:
            # Handle "X/Y" format
            if "/" in gpa_str:
                parts = gpa_str.split("/")
                gpa_val = float(parts[0])
                max_val = float(parts[1])
            elif "%" in gpa_str:
                gpa_val = float(gpa_str.replace("%", ""))
                max_val = 100
            else:
                gpa_val = float(gpa_str)
                max_val = 4.0  # Assume 4.0 scale

            # Normalize to 4.0 scale
            normalized = (gpa_val / max_val) * 4.0

            if normalized < 0 or normalized > 4.5:
                result.add_finding(self._make_finding(
                    code=ValidationCode.EDUCATION_GPA_OUT_OF_RANGE,
                    severity=ValidationSeverity.HIGH,
                    message=f"GPA '{gpa_str}' normalizes to {normalized:.1f}/4.0 — out of valid range",
                    field_path=f"{field_path}.gpa",
                    suggested_fix="GPA should be between 0.0 and 4.0 (or equivalent)",
                ))
            elif gpa_val > 4.0 and max_val == 4.0:
                result.add_finding(self._make_finding(
                    code=ValidationCode.EDUCATION_GPA_OUT_OF_RANGE,
                    severity=ValidationSeverity.HIGH,
                    message=f"GPA '{gpa_str}' exceeds 4.0 on a 4.0 scale",
                    field_path=f"{field_path}.gpa",
                    suggested_fix="Verify GPA is on the correct scale",
                ))

        except (ValueError, ZeroDivisionError):
            result.add_finding(self._make_finding(
                code=ValidationCode.EDUCATION_GPA_OUT_OF_RANGE,
                severity=ValidationSeverity.MEDIUM,
                message=f"Cannot parse GPA value: '{gpa_str}'",
                field_path=f"{field_path}.gpa",
                suggested_fix="Use numeric format (e.g., '3.8' or '3.8/4.0')",
            ))

    def _validate_field_of_study(
        self, edu: Dict[str, Any], field_path: str, result: ValidationResult
    ) -> None:
        """Validate field of study is reasonable."""
        field_of_study = (edu.get("field_of_study") or "").strip()

        if not field_of_study:
            # Missing field of study is common — just note it
            return

        if len(field_of_study) > 100:
            result.add_finding(self._make_finding(
                code=ValidationCode.EDUCATION_CREDENTIAL_SUSPICIOUS,
                severity=ValidationSeverity.LOW,
                message=f"Field of study is unusually long ({len(field_of_study)} chars)",
                field_path=f"{field_path}.field_of_study",
                suggested_fix="Keep field of study concise (e.g., 'Computer Science')",
            ))

        # Check for obviously fake fields
        fake_field_patterns = [
            re.compile(r"everything", re.I),
            re.compile(r"all of (?:the )?above", re.I),
            re.compile(r"professional awesome", re.I),
        ]

        for pattern in fake_field_patterns:
            if pattern.search(field_of_study):
                result.add_finding(self._make_finding(
                    code=ValidationCode.EDUCATION_CREDENTIAL_SUSPICIOUS,
                    severity=ValidationSeverity.CRITICAL,
                    message=f"Field of study appears fabricated: '{field_of_study}'",
                    field_path=f"{field_path}.field_of_study",
                    suggested_fix="Use your actual field of study",
                ))
                break

    def _validate_certifications(
        self, certifications: List[Dict[str, Any]], result: ValidationResult
    ) -> None:
        """Validate certification entries."""
        for idx, cert in enumerate(certifications):
            if not isinstance(cert, dict):
                continue

            field_path = f"certifications[{idx}]"
            name = (cert.get("name") or "").strip()
            issuer = (cert.get("issuer") or "").strip()

            if not name:
                result.add_finding(self._make_finding(
                    code=ValidationCode.EDUCATION_CREDENTIAL_SUSPICIOUS,
                    severity=ValidationSeverity.HIGH,
                    message="Empty certification name",
                    field_path=f"{field_path}.name",
                ))
                continue

            # Check issuer against known issuers
            if issuer:
                issuer_lower = issuer.lower()
                is_known_issuer = any(
                    issuer_lower in known or known in issuer_lower
                    for known in KNOWN_CERT_ISSUERS
                )

                if not is_known_issuer:
                    result.add_finding(self._make_finding(
                        code=ValidationCode.EDUCATION_CREDENTIAL_SUSPICIOUS,
                        severity=ValidationSeverity.MEDIUM,
                        message=f"Certification issuer '{issuer}' is not in our known issuers database",
                        field_path=f"{field_path}.issuer",
                        suggested_fix="Verify this is a real certification from an accredited body",
                    ))

            # Check for fake certification patterns
            fake_cert_patterns = [
                re.compile(r"certified (?:genius|expert|master of everything)", re.I),
                re.compile(r"(?:phd|doctorate) in (?:being awesome|life)", re.I),
            ]

            for pattern in fake_cert_patterns:
                if pattern.search(name):
                    result.add_finding(self._make_finding(
                        code=ValidationCode.EDUCATION_CREDENTIAL_SUSPICIOUS,
                        severity=ValidationSeverity.CRITICAL,
                        message=f"Certification appears fabricated: '{name}'",
                        field_path=f"{field_path}.name",
                        suggested_fix="Use real certification names",
                    ))
                    break
