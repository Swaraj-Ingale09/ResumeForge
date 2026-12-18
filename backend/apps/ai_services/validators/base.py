"""
Base validation framework — error taxonomy, result types, pipeline orchestration.

Error Taxonomy:
    CRITICAL  — Data is factually wrong or fabricated. Block + rollback.
    HIGH      — Data is implausible or violates constraints. Block + reject.
    MEDIUM    — Data is suspicious but possibly valid. Flag + require review.
    LOW       — Data is suboptimal but not dangerous. Flag + allow through.
    INFO      — Informational observation. Log only.
"""

from __future__ import annotations

import logging
import time
from abc import ABC, abstractmethod
from dataclasses import dataclass, field
from enum import Enum
from typing import Any, Dict, List, Optional

logger = logging.getLogger("ai_services.validation")


# ─── Error Taxonomy ──────────────────────────────────────────────────────────

class ValidationSeverity(str, Enum):
    """Severity levels for validation findings. Ordered by danger."""
    CRITICAL = "critical"  # Fabricated data, factual errors — BLOCK
    HIGH = "high"          # Implausible data, constraint violations — BLOCK
    MEDIUM = "medium"      # Suspicious but possibly valid — FLAG
    LOW = "low"            # Suboptimal but not dangerous — FLAG
    INFO = "info"          # Informational — LOG ONLY


class ValidationCode(str, Enum):
    """Machine-readable validation codes for programmatic handling."""

    # Skill errors (1xxx)
    SKILL_INVENTED = "1001"
    SKILL_INVALID_CATEGORY = "1002"
    SKILL_PROFICIENCY_INVALID = "1003"
    SKILL_NAME_TOO_GENERIC = "1004"
    SKILL_DUPLICATE = "1005"

    # Date errors (2xxx)
    DATE_INVALID_FORMAT = "2001"
    DATE_FUTURE = "2002"
    DATE_END_BEFORE_START = "2003"
    DATE_UNREASONABLE_SPAN = "2004"
    DATE_CHRONOLOGY_CONFLICT = "2005"
    DATE_OVERLAP = "2006"

    # Company errors (3xxx)
    COMPANY_INVENTED = "3001"
    COMPANY_TOO_SIMILAR_TO_REAL = "3002"
    COMPANY_SUSPICIOUS_NAME = "3003"

    # Education errors (4xxx)
    EDUCATION_INSTITUTION_INVENTED = "4001"
    EDUCATION_DEGREE_INVALID = "4002"
    EDUCATION_GPA_OUT_OF_RANGE = "4003"
    EDUCATION_DATE_INVALID = "4004"
    EDUCATION_CREDENTIAL_SUSPICIOUS = "4005"

    # Semantic errors (5xxx)
    SEMANTIC_EXPERIENCE_INFLATED = "5001"
    SEMANTIC_UNVERIFIABLE_CLAIM = "5002"
    SEMANTIC_INTERNATIONAL_DETECTION = "5003"
    SEMANTIC_LENGTH_ABUSE = "5004"

    # General errors (9xxx)
    GENERAL_MISSING_REQUIRED_FIELD = "9001"
    GENERAL_UNEXPECTED_TYPE = "9002"
    GENERAL_TEXT_TOO_LONG = "9003"
    GENERAL_EMPTY_CONTENT = "9004"


# ─── Result Types ────────────────────────────────────────────────────────────

@dataclass
class ValidationFinding:
    """A single validation finding (error, warning, or pass)."""
    code: ValidationCode
    severity: ValidationSeverity
    message: str
    field_path: str          # e.g. "experience[0].company"
    suggested_fix: str = ""
    metadata: Dict[str, Any] = field(default_factory=dict)


@dataclass
class ValidationResult:
    """Aggregated result from a single validator."""
    validator_name: str
    findings: List[ValidationFinding] = field(default_factory=list)
    processing_time_ms: float = 0.0
    passed: bool = True

    @property
    def has_critical(self) -> bool:
        return any(f.severity == ValidationSeverity.CRITICAL for f in self.findings)

    @property
    def has_high(self) -> bool:
        return any(f.severity == ValidationSeverity.HIGH for f in self.findings)

    @property
    def has_blocking(self) -> bool:
        return self.has_critical or self.has_high

    @property
    def blocking_findings(self) -> List[ValidationFinding]:
        return [f for f in self.findings if f.severity in (ValidationSeverity.CRITICAL, ValidationSeverity.HIGH)]

    @property
    def all_findings(self) -> List[ValidationFinding]:
        return self.findings

    def add_finding(self, finding: ValidationFinding) -> None:
        self.findings.append(finding)
        if finding.severity in (ValidationSeverity.CRITICAL, ValidationSeverity.HIGH):
            self.passed = False

    def merge(self, other: ValidationResult) -> None:
        """Merge another result into this one."""
        self.findings.extend(other.findings)
        if not other.passed:
            self.passed = False


@dataclass
class PipelineResult:
    """Aggregated result from the full validation pipeline."""
    overall_passed: bool
    sanitized_data: Dict[str, Any]
    results: List[ValidationResult] = field(default_factory=list)
    total_findings: int = 0
    blocking_findings: int = 0
    processing_time_ms: float = 0.0
    rollback_triggered: bool = False

    @property
    def critical_count(self) -> int:
        return sum(
            1 for r in self.results
            for f in r.findings
            if f.severity == ValidationSeverity.CRITICAL
        )

    @property
    def high_count(self) -> int:
        return sum(
            1 for r in self.results
            for f in r.findings
            if f.severity == ValidationSeverity.HIGH
        )

    @property
    def medium_count(self) -> int:
        return sum(
            1 for r in self.results
            for f in r.findings
            if f.severity == ValidationSeverity.MEDIUM
        )

    @property
    def low_count(self) -> int:
        return sum(
            1 for r in self.results
            for f in r.findings
            if f.severity == ValidationSeverity.LOW
        )


# ─── Exceptions ──────────────────────────────────────────────────────────────

class ValidationError(Exception):
    """Raised when validation fails with CRITICAL or HIGH severity."""
    def __init__(self, result: PipelineResult):
        self.result = result
        blocking = result.blocking_findings
        messages = [f"[{f.severity.value}] {f.code.value}: {f.message} ({f.field_path})" for f in blocking]
        super().__init__(f"Validation failed with {len(blocking)} blocking issues:\n" + "\n".join(messages))


class ValidationWarning(Exception):
    """Raised when validation has MEDIUM severity findings that need review."""
    def __init__(self, result: PipelineResult):
        self.result = result


class ValidationPass(Exception):
    """Not an error — signals that validation passed with non-blocking findings."""
    def __init__(self, result: PipelineResult):
        self.result = result


# ─── Base Validator ──────────────────────────────────────────────────────────

class BaseValidator(ABC):
    """
    Abstract base for all validators.

    Each validator:
      - Receives the full parsed_data dict
      - Inspects specific fields
      - Returns a ValidationResult with findings
      - Can mutate data to sanitize (strip dangerous content)
      - Never raises exceptions — findings are the error mechanism
    """

    name: str = "base"
    description: str = ""

    @abstractmethod
    def validate(self, data: Dict[str, Any], context: Optional[Dict[str, Any]] = None) -> ValidationResult:
        """
        Run validation on data.

        Args:
            data: The parsed_data dict (mutable — validators may sanitize in-place)
            context: Optional context (user_id, resume_id, jd_text, etc.)

        Returns:
            ValidationResult with findings
        """
        ...

    def _make_finding(
        self,
        code: ValidationCode,
        severity: ValidationSeverity,
        message: str,
        field_path: str,
        suggested_fix: str = "",
        **metadata,
    ) -> ValidationFinding:
        return ValidationFinding(
            code=code,
            severity=severity,
            message=message,
            field_path=field_path,
            suggested_fix=suggested_fix,
            metadata=metadata,
        )

    def _start_timer(self) -> float:
        return time.perf_counter()

    def _elapsed_ms(self, start: float) -> float:
        return (time.perf_counter() - start) * 1000


# ─── Validator Pipeline ──────────────────────────────────────────────────────

class ValidatorPipeline:
    """
    Orchestrates multiple validators in sequence.

    Execution order matters — cheaper validators run first.
    Pipeline stops early if a CRITICAL finding is raised (fail-fast).
    """

    def __init__(self, validators: Optional[List[BaseValidator]] = None):
        self._validators = validators or []

    def add(self, validator: BaseValidator) -> ValidatorPipeline:
        self._validators.append(validator)
        return self

    def validate(
        self,
        data: Dict[str, Any],
        context: Optional[Dict[str, Any]] = None,
    ) -> PipelineResult:
        """
        Run all validators against data.

        Returns PipelineResult with overall pass/fail, all findings,
        and the (potentially sanitized) data.
        """
        start = time.perf_counter()
        results: List[ValidationResult] = []
        overall_passed = True

        for validator in self._validators:
            try:
                result = validator.validate(data, context)
                results.append(result)

                if not result.passed:
                    overall_passed = False

                    # Fail-fast on CRITICAL: skip remaining validators
                    if result.has_critical:
                        logger.warning(
                            f"CRITICAL finding in {validator.name}, "
                            f"skipping remaining validators"
                        )
                        break

            except Exception as e:
                # A validator crashing is itself a CRITICAL finding
                logger.error(f"Validator {validator.name} crashed: {e}")
                overall_passed = False
                results.append(ValidationResult(
                    validator_name=validator.name,
                    findings=[ValidationFinding(
                        code=ValidationCode.GENERAL_UNEXPECTED_TYPE,
                        severity=ValidationSeverity.CRITICAL,
                        message=f"Validator crashed: {type(e).__name__}: {e}",
                        field_path="<pipeline>",
                    )],
                    passed=False,
                ))
                break

        total_findings = sum(len(r.findings) for r in results)
        blocking_findings = sum(len(r.blocking_findings) for r in results)

        return PipelineResult(
            overall_passed=overall_passed,
            sanitized_data=data,
            results=results,
            total_findings=total_findings,
            blocking_findings=blocking_findings,
            processing_time_ms=(time.perf_counter() - start) * 1000,
        )
