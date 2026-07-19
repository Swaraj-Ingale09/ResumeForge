"""
Tests for company integrity, education integrity, and semantic similarity validators.
"""

from django.test import TestCase

from apps.ai_services.validators.base import ValidationCode, ValidationSeverity
from apps.ai_services.validators.company_validator import (
    CompanyIntegrityValidator,
    _is_suspicious_pattern,
)
from apps.ai_services.validators.education_validator import EducationIntegrityValidator
from apps.ai_services.validators.semantic_validator import (
    SemanticSimilarityValidator,
    _jaccard_similarity,
    _tokenize,
)


class CompanyIntegrityValidatorTest(TestCase):
    def setUp(self):
        self.v = CompanyIntegrityValidator()

    def test_known_company(self):
        data = {"experience": [{"company": "Google"}]}
        r = self.v.validate(data)
        self.assertEqual(data["experience"][0]["company"], "google")

    def test_suspicious_pattern(self):
        self.assertTrue(_is_suspicious_pattern("A Tech Solutions"))
        self.assertTrue(_is_suspicious_pattern("Global Digital Corp"))
        self.assertFalse(_is_suspicious_pattern("Google"))

    def test_suspicious_company_blocked(self):
        data = {"experience": [{"company": "A Tech Solutions"}]}
        r = self.v.validate(data)
        self.assertTrue(any(f.severity == ValidationSeverity.CRITICAL for f in r.findings))

    def test_empty_company(self):
        data = {"experience": [{"company": ""}]}
        r = self.v.validate(data)
        self.assertTrue(any(f.severity == ValidationSeverity.HIGH for f in r.findings))

    def test_unknown_company_medium(self):
        data = {"experience": [{"company": "MyStartupXYZ123"}]}
        r = self.v.validate(data)
        medium = [f for f in r.findings if f.severity == ValidationSeverity.MEDIUM]
        self.assertTrue(len(medium) > 0)

    def test_duplicate_company(self):
        data = {"experience": [{"company": "Google"}, {"company": "Google"}]}
        r = self.v.validate(data)
        self.assertTrue(any("multiple" in f.message for f in r.findings))


class EducationIntegrityValidatorTest(TestCase):
    def setUp(self):
        self.v = EducationIntegrityValidator()

    def test_known_university(self):
        data = {"education": [{"institution": "Stanford University", "degree": "Bachelor of Science", "field_of_study": "CS", "gpa": "3.8"}]}
        r = self.v.validate(data)
        critical = [f for f in r.findings if f.severity == ValidationSeverity.CRITICAL]
        self.assertEqual(len(critical), 0)

    def test_fake_degree(self):
        data = {"education": [{"institution": "Stanford", "degree": "PhD in 2 months", "field_of_study": "CS"}]}
        r = self.v.validate(data)
        self.assertTrue(any(f.code == ValidationCode.EDUCATION_DEGREE_INVALID for f in r.findings))

    def test_gpa_out_of_range(self):
        data = {"education": [{"institution": "MIT", "degree": "BS", "field_of_study": "Physics", "gpa": "5.0"}]}
        r = self.v.validate(data)
        self.assertTrue(any(f.code == ValidationCode.EDUCATION_GPA_OUT_OF_RANGE for f in r.findings))

    def test_empty_institution(self):
        data = {"education": [{"institution": "", "degree": "BS", "field_of_study": "CS"}]}
        r = self.v.validate(data)
        self.assertTrue(any(f.severity == ValidationSeverity.HIGH for f in r.findings))

    def test_fake_field_of_study(self):
        data = {"education": [{"institution": "Harvard", "degree": "MA", "field_of_study": "Everything"}]}
        r = self.v.validate(data)
        self.assertTrue(any(f.severity == ValidationSeverity.CRITICAL for f in r.findings))

    def test_fake_cert_issuer(self):
        data = {"certifications": [{"name": "Certified Genius", "issuer": "Internet Academy of Fake Things"}]}
        r = self.v.validate(data)
        self.assertTrue(any(f.severity == ValidationSeverity.MEDIUM for f in r.findings))


class SemanticSimilarityTest(TestCase):
    def test_identical_tokens(self):
        self.assertEqual(_jaccard_similarity(_tokenize("hello world"), _tokenize("hello world")), 1.0)

    def test_no_overlap(self):
        self.assertEqual(_jaccard_similarity(_tokenize("hello"), _tokenize("foo")), 0.0)


class SemanticSimilarityValidatorTest(TestCase):
    def setUp(self):
        self.v = SemanticSimilarityValidator()

    def test_impossible_team_size(self):
        data = {"experience": [{"highlights": ["Managed a team of 5000 engineers"]}]}
        r = self.v.validate(data)
        self.assertTrue(any(f.severity == ValidationSeverity.HIGH for f in r.findings))

    def test_impossible_revenue(self):
        data = {"experience": [{"highlights": ["Increased revenue by 2000% in a quarter"]}]}
        r = self.v.validate(data)
        self.assertTrue(any(f.severity == ValidationSeverity.HIGH for f in r.findings))

    def test_generic_bullet(self):
        data = {"experience": [{"highlights": ["Responsible for various tasks"]}]}
        r = self.v.validate(data)
        self.assertTrue(any(f.severity == ValidationSeverity.MEDIUM for f in r.findings))

    def test_template_phrases(self):
        data = {"experience": [{"highlights": [
            "Leveraged cutting-edge technology to drive strategic initiatives and deliver exceptional results"
        ]}]}
        r = self.v.validate(data)
        self.assertTrue(any("template" in f.message.lower() for f in r.findings))

    def test_duplicate_bullets(self):
        data = {"experience": [
            {"highlights": ["Built a ML model for prediction"]},
            {"highlights": ["Built a ML model for prediction"]},
        ]}
        r = self.v.validate(data)
        self.assertTrue(any("duplicate" in f.message.lower() for f in r.findings))

    def test_long_bullet(self):
        data = {"experience": [{"highlights": [" ".join(["word"] * 45)]}]}
        r = self.v.validate(data)
        self.assertTrue(any(f.code == ValidationCode.SEMANTIC_LENGTH_ABUSE for f in r.findings))
