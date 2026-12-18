"""
Market Intelligence service layer.
Contains core business logic for market data analysis and calculations.
"""

import logging
from typing import Dict, List, Optional, Tuple
from django.core.cache import cache
from django.utils import timezone
from datetime import timedelta
from .models import SalaryTrend, SkillDemand, CompanyInsight, RoleEvolutionPath, UserMarketAnalysis

logger = logging.getLogger(__name__)

# Cache TTL constants
CACHE_TTL_TRENDS = 3600 * 24  # 24 hours
CACHE_TTL_SKILLS = 3600 * 24  # 24 hours
CACHE_TTL_ANALYSIS = 3600 * 12  # 12 hours


class MarketIntelligenceService:
    """
    Service for aggregating and analyzing market intelligence data.
    """

    @staticmethod
    def get_salary_trends(
        role: str,
        location: str = "USA",
        experience_level: str = "mid"
    ) -> Dict:
        """
        Fetch salary trends for a given role, location, and experience level.
        Uses caching to minimize database queries.
        """
        cache_key = f"salary_trends:{role}:{location}:{experience_level}".lower()
        
        # Try to get from cache
        cached_data = cache.get(cache_key)
        if cached_data:
            logger.info(f"Cache hit for salary trends: {cache_key}")
            return cached_data
        
        try:
            # Query database
            trends = SalaryTrend.objects.filter(
                role_title__icontains=role,
                location__icontains=location,
                experience_level=experience_level
            ).order_by("-last_updated").first()
            
            if trends:
                data = {
                    "found": True,
                    "salary_min": trends.salary_min,
                    "salary_max": trends.salary_max,
                    "salary_median": trends.salary_median,
                    "salary_mean": trends.salary_mean,
                    "percentiles": trends.percentile_data,
                    "currency": trends.currency,
                    "data_source": trends.data_source,
                    "sample_size": trends.sample_size,
                    "last_updated": trends.last_updated.isoformat(),
                }
                logger.info(f"Found salary trends in DB: {role} - {location}")
            else:
                data = {
                    "found": False,
                    "message": f"No salary data found for {role} in {location}",
                    "suggested_action": "Try searching with different parameters"
                }
                logger.warning(f"No salary trends found: {role} - {location}")
            
            # Cache the result
            cache.set(cache_key, data, CACHE_TTL_TRENDS)
            return data
            
        except Exception as e:
            logger.error(f"Error fetching salary trends: {str(e)}")
            return {
                "found": False,
                "error": "Error retrieving salary data",
                "detail": str(e)
            }

    @staticmethod
    def get_skill_demand(role: str, location: Optional[str] = None, limit: int = 20) -> Dict:
        """
        Get top in-demand skills for a role.
        Ranked by salary impact and job demand.
        """
        cache_key = f"skill_demand:{role}:{location or 'global'}"
        
        # Try cache
        cached_data = cache.get(cache_key)
        if cached_data:
            logger.info(f"Cache hit for skill demand: {cache_key}")
            return cached_data
        
        try:
            # Query skills for role
            skills_qs = SkillDemand.objects.filter(
                role_title__icontains=role
            ).order_by("-salary_impact", "-job_posting_count")[:limit]
            
            if not skills_qs.exists():
                logger.warning(f"No skill demand data found for role: {role}")
                return {
                    "found": False,
                    "total": 0,
                    "skills": [],
                    "message": f"No skill data available for {role}"
                }
            
            data = {
                "found": True,
                "total": len(skills_qs),
                "role": role,
                "skills": [
                    {
                        "rank": idx + 1,
                        "skill": skill.skill_name,
                        "category": skill.skill_category,
                        "demand": skill.demand_level,
                        "trend": skill.trending_direction,
                        "growth_rate": f"{skill.growth_rate:.1f}%" if skill.growth_rate else "N/A",
                        "salary_impact": f"+${skill.salary_impact:,}" if skill.salary_impact > 0 else f"-${abs(skill.salary_impact):,}",
                        "hiring_speed": f"{skill.time_to_hire_impact:.0f}% faster" if skill.time_to_hire_impact > 0 else "N/A",
                        "job_postings": skill.job_posting_count,
                        "data_source": skill.data_source,
                    }
                    for idx, skill in enumerate(skills_qs)
                ]
            }
            
            # Cache result
            cache.set(cache_key, data, CACHE_TTL_SKILLS)
            return data
            
        except Exception as e:
            logger.error(f"Error fetching skill demand: {str(e)}")
            return {
                "found": False,
                "error": "Error retrieving skill data",
                "detail": str(e)
            }

    @staticmethod
    def get_market_positioning(
        user_skills: List[str],
        target_role: str,
        location: str = "USA"
    ) -> Dict:
        """
        Analyze where a candidate stands vs market requirements.
        Returns percentile ranking, salary potential, and gaps.
        """
        try:
            # Normalize inputs
            user_skills_normalized = set(s.lower().strip() for s in user_skills if s)
            
            # Get role requirements
            required_skills = SkillDemand.objects.filter(
                role_title__icontains=target_role,
                demand_level__in=["high", "medium"]
            ).values_list("skill_name", flat=True)[:30]
            
            required_normalized = set(s.lower() for s in required_skills)
            
            # Calculate match
            matched_skills = user_skills_normalized.intersection(required_normalized)
            match_percentage = (len(matched_skills) / len(required_normalized) * 100) if required_normalized else 0
            
            # Get salary data
            salary_trends = MarketIntelligenceService.get_salary_trends(
                target_role, location, "mid"
            )
            
            if not salary_trends.get("found"):
                salary_trends = {
                    "salary_median": 100000,
                    "salary_min": 80000,
                    "salary_max": 150000,
                }
            
            # Calculate estimated salary
            base_salary = salary_trends.get("salary_median", 100000)
            missing_skills = required_normalized - user_skills_normalized
            
            salary_adjustment = 0
            for skill in missing_skills:
                skill_obj = SkillDemand.objects.filter(
                    skill_name__iexact=skill
                ).first()
                if skill_obj:
                    salary_adjustment -= skill_obj.salary_impact
            
            estimated_salary = max(base_salary + salary_adjustment, salary_trends.get("salary_min", 80000))
            
            # Determine percentile
            if match_percentage >= 90:
                percentile = "top 10%"
            elif match_percentage >= 75:
                percentile = "top 25%"
            elif match_percentage >= 50:
                percentile = "median (50th percentile)"
            elif match_percentage >= 25:
                percentile = "below median"
            else:
                percentile = "bottom 25%"
            
            # Generate recommendation
            if match_percentage >= 90:
                recommendation = "You're highly competitive for this role. Ready to negotiate top salary."
            elif match_percentage >= 75:
                recommendation = "You're well-positioned. Focus on missing skills to break into top tier."
            elif match_percentage >= 50:
                recommendation = "You're competitive but missing key skills. Target learning plan will help."
            else:
                recommendation = "Significant skill gap. Consider career pivot or intensive upskilling."
            
            result = {
                "match_percentage": round(match_percentage, 1),
                "matched_skills_count": len(matched_skills),
                "missing_skills_count": len(missing_skills),
                "salary_range": {
                    "current_estimated": int(estimated_salary),
                    "market_median": salary_trends.get("salary_median", 100000),
                    "market_min": salary_trends.get("salary_min", 80000),
                    "market_max": salary_trends.get("salary_max", 150000),
                },
                "salary_potential_increase": int(salary_trends.get("salary_max", 150000) - estimated_salary),
                "percentile_ranking": percentile,
                "recommendation": recommendation,
                "top_3_missing_skills": [
                    {"skill": skill, "importance": "high"}
                    for skill in list(missing_skills)[:3]
                ],
                "confidence_score": 0.85,
            }
            
            logger.info(f"Generated market positioning for {target_role}: {match_percentage}% match")
            return result
            
        except Exception as e:
            logger.error(f"Error calculating market positioning: {str(e)}")
            return {
                "error": "Error calculating market positioning",
                "detail": str(e)
            }

    @staticmethod
    def get_role_evolution(current_role: str, years_ahead: int = 5) -> Dict:
        """
        Get logical career progression paths from current role.
        Shows salary progression and skill requirements for each path.
        """
        try:
            evolutions = RoleEvolutionPath.objects.filter(
                from_role__icontains=current_role
            ).order_by("-transition_probability")[:5]
            
            if not evolutions.exists():
                logger.warning(f"No evolution paths found for role: {current_role}")
                return {
                    "found": False,
                    "total": 0,
                    "paths": [],
                    "message": f"No career paths available for {current_role}"
                }
            
            paths = [
                {
                    "rank": idx + 1,
                    "next_role": evo.to_role,
                    "transition_probability": f"{evo.transition_probability * 100:.0f}%",
                    "average_salary_jump": f"+${evo.average_salary_jump:,}",
                    "time_to_transition": f"{evo.average_time_to_transition} months",
                    "difficulty": "Easy (lateral)" if evo.difficulty_score <= 3
                           else "Moderate" if evo.difficulty_score <= 6
                           else "Challenging",
                    "success_rate": f"{evo.success_rate * 100:.0f}%",
                    "required_new_skills": evo.required_skills_new[:5],
                    "data_source": evo.data_source,
                }
                for idx, evo in enumerate(evolutions)
            ]
            
            result = {
                "found": True,
                "current_role": current_role,
                "total": len(paths),
                "paths": paths
            }
            
            logger.info(f"Generated role evolution paths for {current_role}: {len(paths)} paths")
            return result
            
        except Exception as e:
            logger.error(f"Error fetching role evolution: {str(e)}")
            return {
                "error": "Error retrieving role evolution data",
                "detail": str(e)
            }

    @staticmethod
    def get_company_insights(company_name: str) -> Dict:
        """
        Get insights about a specific company's hiring and culture.
        """
        cache_key = f"company_insights:{company_name.lower()}"
        
        # Try cache
        cached_data = cache.get(cache_key)
        if cached_data:
            logger.info(f"Cache hit for company insights: {cache_key}")
            return cached_data
        
        try:
            company = CompanyInsight.objects.filter(
                company_name__icontains=company_name
            ).first()
            
            if not company:
                logger.warning(f"No insights found for company: {company_name}")
                return {
                    "found": False,
                    "message": f"No data available for {company_name}"
                }
            
            data = {
                "found": True,
                "company_name": company.company_name,
                "industry": company.industry,
                "company_size": company.company_size,
                "hiring_velocity": f"{company.hiring_velocity} jobs/week",
                "interview_process": f"{company.interview_process_days:.0f} days average",
                "employee_satisfaction": f"{company.employee_satisfaction_score}/5",
                "average_salary": f"${company.average_salary:,}" if company.average_salary else "N/A",
                "tech_stack": company.tech_stack,
                "top_asked_questions": company.top_asked_questions[:5] if company.top_asked_questions else [],
                "website": company.website_url,
                "data_source": company.data_source,
            }
            
            # Cache result
            cache.set(cache_key, data, CACHE_TTL_TRENDS)
            return data
            
        except Exception as e:
            logger.error(f"Error fetching company insights: {str(e)}")
            return {
                "error": "Error retrieving company data",
                "detail": str(e)
            }


class DataIngestionService:
    """
    Service for ingesting and updating market data from external sources.
    """

    @staticmethod
    def seed_sample_data():
        """
        Seed database with sample market data for testing.
        This should be called during initial setup.
        """
        try:
            # Sample salary trends
            sample_trends = [
                {
                    "role_title": "Senior Software Engineer",
                    "location": "San Francisco",
                    "experience_level": "senior",
                    "salary_min": 150000,
                    "salary_max": 250000,
                    "salary_median": 200000,
                    "salary_mean": 195000,
                    "percentile_data": {"p25": 165000, "p50": 200000, "p75": 230000, "p90": 250000},
                    "data_source": "sample",
                    "sample_size": 150,
                },
                {
                    "role_title": "Product Manager",
                    "location": "New York",
                    "experience_level": "mid",
                    "salary_min": 120000,
                    "salary_max": 180000,
                    "salary_median": 150000,
                    "salary_mean": 145000,
                    "percentile_data": {"p25": 130000, "p50": 150000, "p75": 170000, "p90": 180000},
                    "data_source": "sample",
                    "sample_size": 120,
                },
            ]
            
            for trend_data in sample_trends:
                SalaryTrend.objects.get_or_create(
                    role_title=trend_data["role_title"],
                    location=trend_data["location"],
                    experience_level=trend_data["experience_level"],
                    defaults=trend_data
                )
            
            logger.info(f"Seeded {len(sample_trends)} salary trends")
            
            # Sample skill demands
            sample_skills = [
                {
                    "skill_name": "Python",
                    "skill_category": "Programming Languages",
                    "role_title": "Senior Software Engineer",
                    "demand_level": "high",
                    "trending_direction": "up",
                    "growth_rate": 15.5,
                    "salary_impact": 25000,
                    "time_to_hire_impact": 30,
                    "job_posting_count": 8500,
                    "data_source": "sample",
                },
                {
                    "skill_name": "Kubernetes",
                    "skill_category": "DevOps",
                    "role_title": "Senior Software Engineer",
                    "demand_level": "high",
                    "trending_direction": "up",
                    "growth_rate": 42.0,
                    "salary_impact": 35000,
                    "time_to_hire_impact": 45,
                    "job_posting_count": 3200,
                    "data_source": "sample",
                },
            ]
            
            for skill_data in sample_skills:
                SkillDemand.objects.get_or_create(
                    skill_name=skill_data["skill_name"],
                    role_title=skill_data["role_title"],
                    defaults=skill_data
                )
            
            logger.info(f"Seeded {len(sample_skills)} skill demands")
            
            return {
                "status": "success",
                "message": "Sample data seeded successfully",
                "trends_created": len(sample_trends),
                "skills_created": len(sample_skills),
            }
            
        except Exception as e:
            logger.error(f"Error seeding sample data: {str(e)}")
            return {
                "status": "error",
                "message": str(e)
            }
