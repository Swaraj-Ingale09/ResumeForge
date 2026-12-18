#!/usr/bin/env python
"""
Quick test script for Market Intelligence API
"""

import os
import django
from django.conf import settings

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'config.settings.development')
django.setup()

from apps.market_intelligence.models import SalaryTrend, SkillDemand
from apps.market_intelligence.services import MarketIntelligenceService

def test_database():
    """Test 1: Check if data is in database"""
    salary_count = SalaryTrend.objects.count()
    skill_count = SkillDemand.objects.count()
    print(f"✓ Database has {salary_count} salary trends and {skill_count} skills")
    assert salary_count > 0, "No salary trends in database"
    assert skill_count > 0, "No skills in database"

def test_salary_trends():
    """Test 2: Test salary trends service"""
    result = MarketIntelligenceService.get_salary_trends(
        'Senior Software Engineer', 
        'San Francisco', 
        'senior'
    )
    print(f"✓ Salary trends service: found={result.get('found')}, median=${result.get('salary_median', 0):,}")
    assert result.get('found') == True, "Salary trends not found"

def test_skill_demand():
    """Test 3: Test skill demand service"""
    result = MarketIntelligenceService.get_skill_demand(
        'Senior Software Engineer',
        limit=5
    )
    print(f"✓ Skill demand service: found={result.get('found')}, total={result.get('total', 0)} skills")
    assert result.get('found') == True, "Skill demand not found"
    assert result.get('total', 0) > 0, "No skills returned"

def test_market_positioning():
    """Test 4: Test market positioning"""
    result = MarketIntelligenceService.get_market_positioning(
        ['Python', 'Kubernetes'],
        'Senior Software Engineer',
        'San Francisco'
    )
    print(f"✓ Market positioning: match={result.get('match_percentage', 0):.1f}%, salary_range=${result.get('salary_range', {}).get('market_median', 0):,}")
    assert 'match_percentage' in result, "No match percentage in result"
    assert 'salary_range' in result, "No salary range in result"

def main():
    """Run all tests"""
    print("=" * 60)
    print("MARKET INTELLIGENCE API - TEST SUITE")
    print("=" * 60)
    print()
    
    try:
        test_database()
        print()
        test_salary_trends()
        print()
        test_skill_demand()
        print()
        test_market_positioning()
        print()
        print("=" * 60)
        print("ALL TESTS PASSED ✓✓✓")
        print("=" * 60)
        return 0
    except Exception as e:
        print()
        print("=" * 60)
        print(f"TEST FAILED: {str(e)}")
        print("=" * 60)
        import traceback
        traceback.print_exc()
        return 1

if __name__ == "__main__":
    exit(main())
