"""
Zero-trust validation layer for AI-generated resume content.

All AI output must pass through this layer before reaching the database
or PDF generator. The system assumes ALL AI output is untrusted by default.

Architecture:
    AI Output → Validator Pipeline → [Sanitized Output | Rejected + Rollback]
                                        ↓
                                   Audit Log
"""

from .base import (
    ValidationSeverity,
    ValidationResult,
    ValidationError,
    ValidationWarning,
    ValidationPass,
    BaseValidator,
    ValidatorPipeline,
)
from .skill_validator import SkillWhitelistValidator
from .date_validator import DateIntegrityValidator
from .company_validator import CompanyIntegrityValidator
from .education_validator import EducationIntegrityValidator
from .semantic_validator import SemanticSimilarityValidator
from .rollback import RollbackManager
from .audit import AuditLogger

__all__ = [
    "ValidationSeverity",
    "ValidationResult",
    "ValidationError",
    "ValidationWarning",
    "ValidationPass",
    "BaseValidator",
    "ValidatorPipeline",
    "SkillWhitelistValidator",
    "DateIntegrityValidator",
    "CompanyIntegrityValidator",
    "EducationIntegrityValidator",
    "SemanticSimilarityValidator",
    "RollbackManager",
    "AuditLogger",
]
