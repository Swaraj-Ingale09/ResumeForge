"""
Tests for skill whitelist and date integrity validators.
"""

from datetime import date
from django.test import TestCase

from apps.ai_services.validators.base import ValidationCode, ValidationSeverity
from apps.ai_services.validators.skill_validator import (
    SkillWhitelistValidator,
    _levenshtein_distance,
)
from apps.ai_services.validators.date_validator import (
    DateIntegrityValidator,
    _parse_date,
)


class LevenshteinDistanceTest(TestCase):
    def test_identical(self):
        self.assertEqual(_levenshtein_distance("python", "python"), 0)

    def test_single_edit(self):
        self.assertEqual(_levenshtein_distance("python", "pytho"), 1)

    def test_different(self):
        self.assertEqual(_levenshtein_distance("abc", "xyz"), 3)


class SkillWhitelistValidatorTest(TestCase):
    def setUp(self):
        self.v = SkillWhitelistValidator()

    def test_known_skill_passes(self):
        data = {"skills": [{"name": "Python", "category": "PL", "proficiency": "advanced"}]}
        r = self.v.validate(data)
        self.assertTrue(r.passed)
        self.assertEqual(data["skills"][0]["name"], "python")

    def test_invented_skill_blocked(self):
        data = {"skills": [{"name": "QuantumFusion Pro", "category": "PL", "proficiency": "expert"}]}
        r = self.v.validate(data)
        self.assertFalse(r.passed)
        self.assertEqual(len(data["skills"]), 0)

    def test_typo_corrected(self):
        data = {"skills": [{"name": "pythn", "category": "PL", "proficiency": "advanced"}]}
        self.v.validate(data)
        self.assertEqual(data["skills"][0]["name"], "python")

    def test_duplicate_removed(self):
        data = {"skills": [
            {"name": "Python", "category": "PL", "proficiency": "advanced"},
            {"name": "python", "category": "PL", "proficiency": "expert"},
        ]}
        self.v.validate(data)
        self.assertEqual(len(data["skills"]), 1)

    def test_empty_name_blocked(self):
        data = {"skills": [{"name": "", "category": "PL", "proficiency": "advanced"}]}
        self.v.validate(data)
        self.assertEqual(len(data["skills"]), 0)

    def test_invalid_proficiency_corrected(self):
        data = {"skills": [{"name": "Python", "category": "PL", "proficiency": "super"}]}
        self.v.validate(data)
        self.assertEqual(data["skills"][0]["proficiency"], "intermediate")

    def test_invalid_category_corrected(self):
        data = {"skills": [{"name": "Python", "category": "FakeCat", "proficiency": "advanced"}]}
        self.v.validate(data)
        self.assertEqual(data["skills"][0]["category"], "Other")

    def test_non_list_skills(self):
        r = self.v.validate({"skills": "Python"})
        self.assertFalse(r.passed)

    def test_non_dict_skill(self):
        data = {"skills": ["Python"]}
        self.v.validate(data)
        self.assertEqual(len(data["skills"]), 0)


class DateParsingTest(TestCase):
    def test_mm_yyyy(self):
        self.assertEqual(_parse_date("01/2023"), date(2023, 1, 1))

    def test_yyyy(self):
        self.assertEqual(_parse_date("2023"), date(2023, 1, 1))

    def test_month_name(self):
        self.assertEqual(_parse_date("January 2023"), date(2023, 1, 1))

    def test_present(self):
        self.assertIsNone(_parse_date("Present"))

    def test_invalid(self):
        self.assertIsNone(_parse_date("not-a-date"))


class DateIntegrityValidatorTest(TestCase):
    def setUp(self):
        self.v = DateIntegrityValidator()

    def test_valid_dates(self):
        data = {"experience": [{"start_date": "01/2020", "end_date": "12/2023", "is_current": False}]}
        r = self.v.validate(data)
        critical = [f for f in r.findings if f.severity == ValidationSeverity.CRITICAL]
        self.assertEqual(len(critical), 0)

    def test_end_before_start(self):
        data = {"experience": [{"start_date": "12/2023", "end_date": "01/2020", "is_current": False}]}
        r = self.v.validate(data)
        self.assertFalse(r.passed)

    def test_future_date(self):
        data = {"experience": [{"start_date": "01/2030", "end_date": "12/2035", "is_current": False}]}
        r = self.v.validate(data)
        self.assertFalse(r.passed)

    def test_invalid_format(self):
        data = {"experience": [{"start_date": "xyz", "end_date": "12/2023", "is_current": False}]}
        r = self.v.validate(data)
        self.assertFalse(r.passed)

    def test_current_position(self):
        data = {"experience": [{"start_date": "01/2020", "end_date": "", "is_current": True}]}
        r = self.v.validate(data)
        critical = [f for f in r.findings if f.severity == ValidationSeverity.CRITICAL]
        self.assertEqual(len(critical), 0)

    def test_unreasonable_span(self):
        data = {"experience": [{"start_date": "01/1970", "end_date": "12/2023", "is_current": False}]}
        r = self.v.validate(data)
        self.assertTrue(any(f.code == ValidationCode.DATE_UNREASONABLE_SPAN for f in r.findings))
