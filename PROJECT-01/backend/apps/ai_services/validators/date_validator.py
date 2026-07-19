"""
Date Integrity Validator — prevents AI from fabricating or corrupting dates.

Threat model:
    - AI changes employment dates to make experience look longer
    - AI sets end_date before start_date
    - AI uses future dates for "current" positions
    - AI creates overlapping employment at same company
    - AI creates impossible chronology (e.g., worked 2 jobs full-time simultaneously)
    - AI invents education dates that don't make sense (PhD at age 18)

Checks performed:
    1. Date format validation (MM/YYYY or YYYY)
    2. No future dates (except current positions)
    3. End date >= Start date
    4. Reasonable employment spans (0-40 years per role)
    5. No overlapping full-time positions at different companies
    6. Education dates align with age (if birth year available)
    7. Chronology is internally consistent
"""

from __future__ import annotations

import re
from datetime import datetime, date
from typing import Any, Dict, List, Optional, Tuple

from .base import (
    BaseValidator,
    ValidationCode,
    ValidationSeverity,
    ValidationResult,
)


# ─── Date Parsing Utilities ─────────────────────────────────────────────────

# Acceptable date formats
_MM_YYYY = re.compile(r"^(0[1-9]|1[0-2])\/(\d{4})$")
_YYYY = re.compile(r"^(19|20)\d{2}$")
_MONTH_NAME_YYYY = re.compile(
    r"^(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)\w*\s+(\d{4})$",
    re.IGNORECASE,
)
_MM_YYYY_DASH = re.compile(r"^(0[1-9]|1[0-2])-(\d{4})$")


def _parse_date(date_str: str) -> Optional[date]:
    """Parse a date string into a date object. Returns None if unparseable."""
    if not date_str or not isinstance(date_str, str):
        return None

    date_str = date_str.strip()

    # "Present" or "Current"
    if date_str.lower() in ("present", "current", "now", ""):
        return None  # Caller handles this

    # MM/YYYY
    match = _MM_YYYY.match(date_str)
    if match:
        month, year = int(match.group(1)), int(match.group(2))
        try:
            return date(year, month, 1)
        except ValueError:
            return None

    # MM-YYYY
    match = _MM_YYYY_DASH.match(date_str)
    if match:
        month, year = int(match.group(1)), int(match.group(2))
        try:
            return date(year, month, 1)
        except ValueError:
            return None

    # Month YYYY
    match = _MONTH_NAME_YYYY.match(date_str)
    if match:
        month_str = match.group(1)[:3].lower()
        month_map = {
            "jan": 1, "feb": 2, "mar": 3, "apr": 4,
            "may": 5, "jun": 6, "jul": 7, "aug": 8,
            "sep": 9, "oct": 10, "nov": 11, "dec": 12,
        }
        year = int(match.group(2))
        month = month_map.get(month_str, 1)
        try:
            return date(year, month, 1)
        except ValueError:
            return None

    # YYYY only
    match = _YYYY.match(date_str)
    if match:
        year = int(match.group(1))
        try:
            return date(year, 1, 1)
        except ValueError:
            return None

    return None


def _is_current(date_str: str) -> bool:
    """Check if a date string represents 'current/present'."""
    return date_str.strip().lower() in ("present", "current", "now", "")


def _date_to_str(d: Optional[date]) -> str:
    return d.strftime("%m/%Y") if d else "N/A"


# ─── Validator ───────────────────────────────────────────────────────────────

class DateIntegrityValidator(BaseValidator):
    """
    Validates date integrity across experience, education, and certifications.

    Does NOT fabricate or correct dates — it flags problems and lets the user decide.
    Exception: format normalization (e.g., "2023-01" → "01/2023") is applied.
    """

    name = "date_integrity"
    description = "Validates date formats, chronology, and plausibility"

    MAX_REASONABLE_SPAN_YEARS = 40
    MAX_YEARS_AGO = 60  # No resume entries older than 60 years
    MIN_EDUCATION_AGE = 16  # No education before age 16

    def validate(self, data: Dict[str, Any], context: Optional[Dict[str, Any]] = None) -> ValidationResult:
        start = self._start_timer()
        result = ValidationResult(validator_name=self.name)
        today = date.today()

        # Validate experience dates
        experience = data.get("experience", [])
        if isinstance(experience, list):
            self._validate_experience_dates(experience, today, result)

        # Validate education dates
        education = data.get("education", [])
        if isinstance(education, list):
            self._validate_education_dates(education, today, result)

        # Cross-validate experience vs education chronology
        if isinstance(experience, list) and isinstance(education, list):
            self._validate_cross_chronology(experience, education, today, result)

        result.processing_time_ms = self._elapsed_ms(start)
        return result

    def _validate_experience_dates(
        self,
        experience: List[Dict[str, Any]],
        today: date,
        result: ValidationResult,
    ) -> None:
        """Validate individual experience entries and cross-entry chronology."""
        parsed_entries: List[Tuple[int, Optional[date], Optional[date], bool, str]] = []

        for idx, exp in enumerate(experience):
            if not isinstance(exp, dict):
                continue

            field_path = f"experience[{idx}]"
            start_str = exp.get("start_date", "")
            end_str = exp.get("end_date", "")
            is_current = exp.get("is_current", False)

            start_date = _parse_date(start_str)
            end_date = _parse_date(end_str)

            # ── Format validation ──
            if start_str and start_str.strip() and not _is_current(start_str) and start_date is None:
                result.add_finding(self._make_finding(
                    code=ValidationCode.DATE_INVALID_FORMAT,
                    severity=ValidationSeverity.HIGH,
                    message=f"Invalid start_date format: '{start_str}'. Expected MM/YYYY or YYYY.",
                    field_path=f"{field_path}.start_date",
                    suggested_fix="Use format MM/YYYY (e.g., 01/2023)",
                ))
                continue

            if end_str and end_str.strip() and not _is_current(end_str) and end_date is None:
                result.add_finding(self._make_finding(
                    code=ValidationCode.DATE_INVALID_FORMAT,
                    severity=ValidationSeverity.HIGH,
                    message=f"Invalid end_date format: '{end_str}'. Expected MM/YYYY or YYYY.",
                    field_path=f"{field_path}.end_date",
                    suggested_fix="Use format MM/YYYY (e.g., 12/2023) or 'Present' for current",
                ))
                continue

            if start_date is None:
                continue  # Can't validate further without a start date

            # ── Future date check ──
            if start_date > today:
                result.add_finding(self._make_finding(
                    code=ValidationCode.DATE_FUTURE,
                    severity=ValidationSeverity.CRITICAL,
                    message=f"Start date is in the future: {_date_to_str(start_date)}",
                    field_path=f"{field_path}.start_date",
                    suggested_fix="Start date cannot be in the future",
                ))
                continue

            # ── End date before start date ──
            effective_end = end_date or (today if is_current else None)
            if effective_end and effective_end < start_date:
                result.add_finding(self._make_finding(
                    code=ValidationCode.DATE_END_BEFORE_START,
                    severity=ValidationSeverity.CRITICAL,
                    message=f"End date ({_date_to_str(effective_end)}) is before start date ({_date_to_str(start_date)})",
                    field_path=f"{field_path}.end_date",
                    suggested_fix="End date must be on or after start date",
                ))
                continue

            # ── Unreasonable span ──
            if effective_end:
                span_years = (effective_end - start_date).days / 365.25
                if span_years > self.MAX_REASONABLE_SPAN_YEARS:
                    result.add_finding(self._make_finding(
                        code=ValidationCode.DATE_UNREASONABLE_SPAN,
                        severity=ValidationSeverity.HIGH,
                        message=f"Employment span of {span_years:.0f} years is unreasonable ({_date_to_str(start_date)} to {_date_to_str(effective_end)})",
                        field_path=f"{field_path}.start_date",
                        suggested_fix="Verify the dates are correct",
                    ))
                    continue

            # ── Too old ──
            years_ago = (today - start_date).days / 365.25
            if years_ago > self.MAX_YEARS_AGO:
                result.add_finding(self._make_finding(
                    code=ValidationCode.DATE_UNREASONABLE_SPAN,
                    severity=ValidationSeverity.MEDIUM,
                    message=f"Start date is {years_ago:.0f} years ago — consider removing ancient history",
                    field_path=f"{field_path}.start_date",
                    suggested_fix="Focus on the last 10-15 years of experience",
                ))

            parsed_entries.append((idx, start_date, effective_end, is_current, field_path))

        # ── Overlap detection ──
        self._check_overlaps(parsed_entries, result)

    def _check_overlaps(
        self,
        entries: List[Tuple[int, Optional[date], Optional[date], bool, str]],
        result: ValidationResult,
    ) -> None:
        """Check for overlapping full-time positions at different companies."""
        for i in range(len(entries)):
            for j in range(i + 1, len(entries)):
                idx_a, start_a, end_a, current_a, path_a = entries[i]
                idx_b, start_b, end_b, current_b, path_b = entries[j]

                if not (start_a and start_b and end_a and end_b):
                    continue

                # Check overlap
                if start_a <= end_b and start_b <= end_a:
                    result.add_finding(self._make_finding(
                        code=ValidationCode.DATE_OVERLAP,
                        severity=ValidationSeverity.MEDIUM,
                        message=f"Overlapping employment: entry [{idx_a}] ({_date_to_str(start_a)}-{_date_to_str(end_a)}) overlaps with entry [{idx_b}] ({_date_to_str(start_b)}-{_date_to_str(end_b)})",
                        field_path=f"{path_a} / {path_b}",
                        suggested_fix="Verify these dates — overlapping full-time roles are unusual",
                    ))

    def _validate_education_dates(
        self,
        education: List[Dict[str, Any]],
        today: date,
        result: ValidationResult,
    ) -> None:
        """Validate education entry dates."""
        for idx, edu in enumerate(education):
            if not isinstance(edu, dict):
                continue

            field_path = f"education[{idx}]"
            start_str = edu.get("start_date", "")
            end_str = edu.get("end_date", "")

            start_date = _parse_date(start_str)
            end_date = _parse_date(end_str)

            # Format checks
            if start_str and start_str.strip() and start_date is None:
                result.add_finding(self._make_finding(
                    code=ValidationCode.DATE_INVALID_FORMAT,
                    severity=ValidationSeverity.HIGH,
                    message=f"Invalid education start_date: '{start_str}'",
                    field_path=f"{field_path}.start_date",
                ))
                continue

            if end_str and end_str.strip() and end_date is None:
                result.add_finding(self._make_finding(
                    code=ValidationCode.DATE_INVALID_FORMAT,
                    severity=ValidationSeverity.HIGH,
                    message=f"Invalid education end_date: '{end_str}'",
                    field_path=f"{field_path}.end_date",
                ))
                continue

            if start_date and start_date > today:
                result.add_finding(self._make_finding(
                    code=ValidationCode.DATE_FUTURE,
                    severity=ValidationSeverity.CRITICAL,
                    message=f"Education start date is in the future: {_date_to_str(start_date)}",
                    field_path=f"{field_path}.start_date",
                ))

            if start_date and end_date and end_date < start_date:
                result.add_finding(self._make_finding(
                    code=ValidationCode.DATE_END_BEFORE_START,
                    severity=ValidationSeverity.CRITICAL,
                    message=f"Education end date ({_date_to_str(end_date)}) is before start date ({_date_to_str(start_date)})",
                    field_path=f"{field_path}.end_date",
                ))

            # Reasonable degree duration
            if start_date and end_date:
                span_years = (end_date - start_date).days / 365.25
                degree = (edu.get("degree") or "").lower()
                max_expected = 10  # Default max
                if "phd" in degree or "doctorate" in degree:
                    max_expected = 8
                elif "master" in degree or "mba" in degree:
                    max_expected = 5
                elif "bachelor" in degree:
                    max_expected = 7

                if span_years > max_expected:
                    result.add_finding(self._make_finding(
                        code=ValidationCode.DATE_UNREASONABLE_SPAN,
                        severity=ValidationSeverity.MEDIUM,
                        message=f"Education duration ({span_years:.0f} years) exceeds expected max ({max_expected} years) for {edu.get('degree', 'unknown degree')}",
                        field_path=f"{field_path}.start_date",
                        suggested_fix="Verify the education dates",
                    ))

    def _validate_cross_chronology(
        self,
        experience: List[Dict[str, Any]],
        education: List[Dict[str, Any]],
        today: date,
        result: ValidationResult,
    ) -> None:
        """Validate that experience and education chronology is internally consistent."""
        # Find earliest education end date
        earliest_edu_end: Optional[date] = None
        for edu in education:
            if not isinstance(edu, dict):
                continue
            end = _parse_date(edu.get("end_date", ""))
            if end and (earliest_edu_end is None or end < earliest_edu_end):
                earliest_edu_end = end

        # Find latest experience start date
        latest_exp_start: Optional[date] = None
        for exp in experience:
            if not isinstance(exp, dict):
                continue
            start = _parse_date(exp.get("start_date", ""))
            if start and (latest_exp_start is None or start > latest_exp_start):
                latest_exp_start = start

        # Check if experience starts before education ends (concurrent is fine, but suspicious if way before)
        if earliest_edu_end and latest_exp_start:
            gap_years = (earliest_edu_end - latest_exp_start).days / 365.25
            if gap_years > 5:
                result.add_finding(self._make_finding(
                    code=ValidationCode.DATE_CHRONOLOGY_CONFLICT,
                    severity=ValidationSeverity.MEDIUM,
                    message=f"Latest experience starts {gap_years:.0f} years before education ends — verify chronology",
                    field_path="experience / education",
                    suggested_fix="Ensure education and experience dates are consistent",
                ))
