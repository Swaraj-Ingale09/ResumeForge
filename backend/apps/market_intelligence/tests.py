"""
Tests for Market Intelligence app.
"""

from django.test import TestCase, Client
from django.urls import reverse
from rest_framework import status
from .models import SalaryTrend, SkillDemand, RoleEvolutionPath
from .services import MarketIntelligenceService, DataIngestionService


class SalaryTrendModelTest(TestCase):
    """Test SalaryTrend model."""

    def setUp(self):
        """Create test data."""
        self.salary_trend = SalaryTrend.objects.create(
            role_title="Software Engineer",
            location="San Francisco",
            experience_level="senior",
            salary_min=150000,
            salary_max=250000,
            salary_median=200000,
            salary_mean=195000,
            percentile_data={"p25": 165000, "p50": 200000, "p75": 230000},
            data_source="test",
            sample_size=100,
        )

    def test_salary_trend_creation(self):
        """Test creating a salary trend."""
        self.assertEqual(self.salary_trend.role_title, "Software Engineer")
        self.assertEqual(self.salary_trend.salary_median, 200000)
        self.assertIsNotNone(self.salary_trend.id)

    def test_salary_trend_str(self):
        """Test string representation."""
        expected = "Software Engineer - San Francisco (senior): $200,000"
        self.assertEqual(str(self.salary_trend), expected)


class SkillDemandModelTest(TestCase):
    """Test SkillDemand model."""

    def setUp(self):
        """Create test data."""
        self.skill = SkillDemand.objects.create(
            skill_name="Python",
            skill_category="Programming Languages",
            role_title="Software Engineer",
            demand_level="high",
            trending_direction="up",
            growth_rate=15.5,
            salary_impact=25000,
            job_posting_count=8500,
            data_source="test",
        )

    def test_skill_demand_creation(self):
        """Test creating a skill demand."""
        self.assertEqual(self.skill.skill_name, "Python")
        self.assertEqual(self.skill.salary_impact, 25000)

    def test_skill_demand_str(self):
        """Test string representation."""
        expected = "Python for Software Engineer: high"
        self.assertEqual(str(self.skill), expected)


class SalaryTrendAPITest(TestCase):
    """Test Salary Trend API endpoint."""

    def setUp(self):
        """Setup test client and data."""
        self.client = Client()
        self.salary_trend = SalaryTrend.objects.create(
            role_title="Product Manager",
            location="New York",
            experience_level="mid",
            salary_min=120000,
            salary_max=180000,
            salary_median=150000,
            data_source="test",
            sample_size=50,
        )

    def test_salary_trends_get_success(self):
        """Test successful GET request."""
        url = reverse("market_intelligence:salary-trends")
        response = self.client.get(url, {"role": "Product Manager", "location": "New York"})
        
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertIn("found", response.data)
        self.assertTrue(response.data["found"])
        self.assertEqual(response.data["salary_median"], 150000)

    def test_salary_trends_missing_role(self):
        """Test missing required parameter."""
        url = reverse("market_intelligence:salary-trends")
        response = self.client.get(url, {})
        
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn("errors", response.data)


class SkillDemandAPITest(TestCase):
    """Test Skill Demand API endpoint."""

    def setUp(self):
        """Setup test client and data."""
        self.client = Client()
        self.skill1 = SkillDemand.objects.create(
            skill_name="Python",
            skill_category="Languages",
            role_title="Data Scientist",
            demand_level="high",
            trending_direction="up",
            salary_impact=30000,
            job_posting_count=5000,
            data_source="test",
        )
        self.skill2 = SkillDemand.objects.create(
            skill_name="TensorFlow",
            skill_category="Frameworks",
            role_title="Data Scientist",
            demand_level="high",
            trending_direction="up",
            salary_impact=25000,
            job_posting_count=3000,
            data_source="test",
        )

    def test_skill_demand_get_success(self):
        """Test successful skill demand retrieval."""
        url = reverse("market_intelligence:skill-demand")
        response = self.client.get(url, {"role": "Data Scientist"})
        
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertTrue(response.data["found"])
        self.assertEqual(response.data["total"], 2)


class MarketPositioningAPITest(TestCase):
    """Test Market Positioning API endpoint."""

    def setUp(self):
        """Setup test client and data."""
        self.client = Client()
        # Create salary trend
        SalaryTrend.objects.create(
            role_title="Data Scientist",
            location="USA",
            experience_level="mid",
            salary_min=100000,
            salary_max=160000,
            salary_median=130000,
            data_source="test",
        )
        # Create skill demands
        SkillDemand.objects.create(
            skill_name="Python",
            role_title="Data Scientist",
            demand_level="high",
            salary_impact=20000,
            data_source="test",
        )

    def test_market_positioning_post_success(self):
        """Test successful positioning calculation."""
        url = reverse("market_intelligence:positioning")
        data = {
            "skills": ["Python", "SQL"],
            "target_role": "Data Scientist",
            "location": "USA"
        }
        response = self.client.post(url, data, content_type="application/json")
        
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertIn("match_percentage", response.data)
        self.assertIn("salary_range", response.data)

    def test_market_positioning_missing_skills(self):
        """Test missing skills parameter."""
        url = reverse("market_intelligence:positioning")
        data = {
            "target_role": "Data Scientist",
        }
        response = self.client.post(url, data, content_type="application/json")
        
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)


class MarketIntelligenceServiceTest(TestCase):
    """Test MarketIntelligenceService."""

    def setUp(self):
        """Setup test data."""
        self.salary_trend = SalaryTrend.objects.create(
            role_title="Engineer",
            location="SF",
            experience_level="mid",
            salary_min=100000,
            salary_max=150000,
            salary_median=125000,
            data_source="test",
        )

    def test_get_salary_trends(self):
        """Test getting salary trends."""
        result = MarketIntelligenceService.get_salary_trends("Engineer", "SF", "mid")
        
        self.assertTrue(result["found"])
        self.assertEqual(result["salary_median"], 125000)

    def test_get_salary_trends_not_found(self):
        """Test salary trends not found."""
        result = MarketIntelligenceService.get_salary_trends("Nonexistent", "Mars", "senior")
        
        self.assertFalse(result["found"])

    def test_data_ingestion_seed(self):
        """Test seeding sample data."""
        # Clear existing data
        SalaryTrend.objects.all().delete()
        
        result = DataIngestionService.seed_sample_data()
        
        self.assertEqual(result["status"], "success")
        self.assertGreater(result["trends_created"], 0)
        self.assertGreater(result["skills_created"], 0)


class HealthCheckTest(TestCase):
    """Test health check endpoint."""

    def setUp(self):
        """Setup test client."""
        self.client = Client()

    def test_health_check_success(self):
        """Test health check returns 200."""
        url = reverse("market_intelligence:health")
        response = self.client.get(url)
        
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data["status"], "healthy")
        self.assertEqual(response.data["service"], "market_intelligence")
