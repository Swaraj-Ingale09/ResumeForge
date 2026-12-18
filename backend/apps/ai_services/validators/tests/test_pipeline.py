"""
Tests for pipeline orchestration, rollback mechanism, and audit logging.
"""

import json
from django.test import TestCase, TransactionTestCase
from django.contrib.auth import get_user_model

from apps.ai_services.validators.base import (
    BaseValidator,
    PipelineResult,
    ValidationCode,
    ValidationSeverity,
    ValidationResult,
    ValidatorPipeline,
)
from apps.ai_services.validators.rollback import RollbackManager
from apps.ai_services.validators.pipeline import validate_ai_output

User = get_user_model()


class ValidatorPipelineTest(TestCase):
    def test_empty_pipeline_passes(self):
        p = ValidatorPipeline([])
        r = p.validate({"skills": [], "experience": []})
        self.assertTrue(r.overall_passed)

    def test_passing_validator(self):
        class OK(BaseValidator):
            name = "ok"
            def validate(self, data, context=None):
                return ValidationResult(validator_name=self.name)

        p = ValidatorPipeline([OK()])
        r = p.validate({})
        self.assertTrue(r.overall_passed)

    def test_failing_validator_blocks(self):
        class Fail(BaseValidator):
            name = "fail"
            def validate(self, data, context=None):
                r = ValidationResult(validator_name=self.name, passed=False)
                r.add_finding(self._make_finding(
                    code=ValidationCode.SKILL_INVENTED,
                    severity=ValidationSeverity.CRITICAL,
                    message="test failure",
                    field_path="skills[0]",
                ))
                return r

        p = ValidatorPipeline([Fail()])
        r = p.validate({})
        self.assertFalse(r.overall_passed)
        self.assertEqual(r.critical_count, 1)

    def test_fail_fast_on_critical(self):
        call_count = 0

        class CriticalFail(BaseValidator):
            name = "critical"
            def validate(self, data, context=None):
                nonlocal call_count
                call_count += 1
                r = ValidationResult(validator_name=self.name, passed=False)
                r.add_finding(self._make_finding(
                    code=ValidationCode.SKILL_INVENTED,
                    severity=ValidationSeverity.CRITICAL,
                    message="critical",
                    field_path="test",
                ))
                return r

        class ShouldNotRun(BaseValidator):
            name = "should_not_run"
            def validate(self, data, context=None):
                nonlocal call_count
                call_count += 1
                return ValidationResult(validator_name=self.name)

        p = ValidatorPipeline([CriticalFail(), ShouldNotRun()])
        r = p.validate({})
        self.assertEqual(call_count, 1)  # Second validator should NOT have run

    def test_validator_crash_handled(self):
        class Crash(BaseValidator):
            name = "crash"
            def validate(self, data, context=None):
                raise RuntimeError("boom")

        p = ValidatorPipeline([Crash()])
        r = p.validate({})
        self.assertFalse(r.overall_passed)

    def test_pipeline_result_counts(self):
        class MediumFind(BaseValidator):
            name = "medium"
            def validate(self, data, context=None):
                r = ValidationResult(validator_name=self.name)
                r.add_finding(self._make_finding(
                    code=ValidationCode.COMPANY_INVENTED,
                    severity=ValidationSeverity.MEDIUM,
                    message="medium finding",
                    field_path="test",
                ))
                return r

        class LowFind(BaseValidator):
            name = "low"
            def validate(self, data, context=None):
                r = ValidationResult(validator_name=self.name)
                r.add_finding(self._make_finding(
                    code=ValidationCode.SKILL_DUPLICATE,
                    severity=ValidationSeverity.LOW,
                    message="low finding",
                    field_path="test",
                ))
                return r

        p = ValidatorPipeline([MediumFind(), LowFind()])
        r = p.validate({})
        self.assertTrue(r.overall_passed)  # No blocking findings
        self.assertEqual(r.medium_count, 1)
        self.assertEqual(r.low_count, 1)
        self.assertEqual(r.total_findings, 2)


class RollbackManagerTest(TestCase):
    def setUp(self):
        self.mgr = RollbackManager(max_snapshots=5)

    def test_snapshot_and_rollback(self):
        original = {"skills": [{"name": "Python"}], "summary": "Original"}
        snap = self.mgr.snapshot("resume-1", original, source="test")

        # Mutate original
        original["skills"] = [{"name": "InventedSkill"}]

        # Rollback
        restored = self.mgr.rollback(snap.id)
        self.assertIsNotNone(restored)
        self.assertEqual(restored["skills"][0]["name"], "Python")
        self.assertEqual(restored["summary"], "Original")

    def test_rollback_returns_deep_copy(self):
        data = {"skills": [{"name": "Python"}]}
        snap = self.mgr.snapshot("r1", data)

        restored = self.mgr.rollback(snap.id)
        restored["skills"][0]["name"] = "Changed"

        # Snapshot should be unaffected
        snap_data = self.mgr.rollback(snap.id)
        self.assertEqual(snap_data["skills"][0]["name"], "Python")

    def test_max_snapshots_evicts_oldest(self):
        for i in range(7):
            self.mgr.snapshot(f"r{i}", {"i": i})
        self.assertEqual(len(self.mgr._snapshots), 5)

    def test_rollback_nonexistent_returns_none(self):
        self.assertIsNone(self.mgr.rollback("nonexistent-id"))

    def test_get_latest_for_resume(self):
        self.mgr.snapshot("r1", {"v": 1})
        self.mgr.snapshot("r1", {"v": 2})
        self.mgr.snapshot("r2", {"v": 1})

        latest = self.mgr.get_latest_for_resume("r1")
        self.assertIsNotNone(latest)
        self.assertEqual(latest.data["v"], 2)

    def test_clear_specific_resume(self):
        self.mgr.snapshot("r1", {"a": 1})
        self.mgr.snapshot("r2", {"b": 2})
        cleared = self.mgr.clear("r1")
        self.assertEqual(cleared, 1)
        self.assertEqual(len(self.mgr._snapshots), 1)

    def test_stats(self):
        self.mgr.snapshot("r1", {"a": 1})
        self.mgr.snapshot("r1", {"a": 2})
        self.mgr.snapshot("r2", {"b": 1})
        stats = self.mgr.stats
        self.assertEqual(stats["total_snapshots"], 3)
        self.assertEqual(stats["unique_resumes"], 2)


class ValidateAIOuputTest(TestCase):
    def test_clean_data_passes(self):
        data = {
            "skills": [{"name": "Python", "category": "PL", "proficiency": "advanced"}],
            "experience": [{"start_date": "01/2020", "end_date": "12/2023", "is_current": False, "company": "Google"}],
            "education": [{"institution": "MIT", "degree": "Bachelor of Science", "field_of_study": "CS"}],
            "summary": "Experienced Python developer",
        }
        r = validate_ai_output(data, operation="test")
        self.assertTrue(r.overall_passed)

    def test_mixed_data_partial_pass(self):
        data = {
            "skills": [
                {"name": "Python", "category": "PL", "proficiency": "advanced"},
                {"name": "FakeSkill999", "category": "PL", "proficiency": "expert"},
            ],
            "experience": [],
            "education": [],
        }
        r = validate_ai_output(data, operation="test")
        # Fake skill should be removed, valid skill kept
        self.assertEqual(len(data["skills"]), 1)
        self.assertEqual(data["skills"][0]["name"], "python")

    def test_heavily_fabricated_data_blocked(self):
        data = {
            "skills": [{"name": "QuantumFusion Pro", "category": "PL", "proficiency": "expert"}],
            "experience": [{"start_date": "01/2030", "end_date": "12/2035", "is_current": False, "company": "A Tech Solutions"}],
            "education": [{"institution": "", "degree": "PhD in 2 months", "field_of_study": "Everything"}],
            "summary": "Leveraged cutting-edge technology to drive strategic initiatives and deliver exceptional results world-class",
        }
        r = validate_ai_output(data, operation="test")
        self.assertFalse(r.overall_passed)
        self.assertGreater(r.critical_count, 0)
