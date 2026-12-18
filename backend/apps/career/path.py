"""
Career Path Visualization for ResumeForge.
Generates career progression paths and recommendations.
"""

import json
import logging
from typing import Any
from datetime import datetime

from django.db import models
from django.conf import settings

logger = logging.getLogger(__name__)


class CareerPathEngine:
    """AI-powered career path generation and visualization."""
    
    CAREER_LADDERS = {
        "software_engineering": {
            "levels": [
                {"title": "Junior Software Engineer", "years": "0-2", "salary_range": "$60k-$85k"},
                {"title": "Software Engineer", "years": "2-5", "salary_range": "$85k-$120k"},
                {"title": "Senior Software Engineer", "years": "5-8", "salary_range": "$120k-$160k"},
                {"title": "Staff Engineer", "years": "8-12", "salary_range": "$150k-$200k"},
                {"title": "Principal Engineer", "years": "12+", "salary_range": "$180k-$250k+"},
            ],
            "parallel_paths": [
                {"title": "Engineering Manager", "branch_from": "Senior", "years": "6-8"},
                {"title": "Technical Lead", "branch_from": "Senior", "years": "5-7"},
                {"title": "Solutions Architect", "branch_from": "Staff", "years": "10+"},
            ]
        },
        "product_management": {
            "levels": [
                {"title": "Associate Product Manager", "years": "0-2", "salary_range": "$70k-$90k"},
                {"title": "Product Manager", "years": "2-5", "salary_range": "$90k-$130k"},
                {"title": "Senior Product Manager", "years": "5-8", "salary_range": "$130k-$170k"},
                {"title": "Director of Product", "years": "8-12", "salary_range": "$160k-$220k"},
                {"title": "VP of Product", "years": "12+", "salary_range": "$200k-$300k+"},
            ],
            "parallel_paths": [
                {"title": "Product Lead", "branch_from": "Senior PM", "years": "7-10"},
                {"title": "Product Operations Manager", "branch_from": "PM", "years": "4-6"},
                {"title": "Chief Product Officer", "branch_from": "VP Product", "years": "15+"},
            ]
        },
        "data_science": {
            "levels": [
                {"title": "Junior Data Scientist", "years": "0-2", "salary_range": "$65k-$90k"},
                {"title": "Data Scientist", "years": "2-5", "salary_range": "$90k-$130k"},
                {"title": "Senior Data Scientist", "years": "5-8", "salary_range": "$130k-$170k"},
                {"title": "Staff Data Scientist", "years": "8-12", "salary_range": "$160k-$210k"},
                {"title": "Principal Data Scientist", "years": "12+", "salary_range": "$190k-$260k+"},
            ],
            "parallel_paths": [
                {"title": "ML Engineer", "branch_from": "Senior DS", "years": "6-8"},
                {"title": "Data Science Manager", "branch_from": "Senior DS", "years": "7-10"},
                {"title": "Head of AI/ML", "branch_from": "Staff DS", "years": "10+"},
            ]
        },
        "design": {
            "levels": [
                {"title": "Junior Designer", "years": "0-2", "salary_range": "$50k-$70k"},
                {"title": "Designer", "years": "2-5", "salary_range": "$70k-$100k"},
                {"title": "Senior Designer", "years": "5-8", "salary_range": "$100k-$140k"},
                {"title": "Lead Designer", "years": "8-12", "salary_range": "$130k-$180k"},
                {"title": "Design Director", "years": "12+", "salary_range": "$160k-$220k+"},
            ],
            "parallel_paths": [
                {"title": "UX Researcher", "branch_from": "Senior Designer", "years": "6-8"},
                {"title": "Design Manager", "branch_from": "Lead Designer", "years": "9-12"},
                {"title": "VP of Design", "branch_from": "Design Director", "years": "12+"},
            ]
        }
    }
    
    def __init__(self):
        try:
            from apps.ai_services.services import AIService
            self.ai_service = AIService()
        except ImportError:
            logger.warning("AIService not available")
            self.ai_service = None
    
    async def generate_career_path(
        self,
        current_role: str,
        target_role: str,
        skills: list,
        experience_years: int = 0
    ) -> dict:
        """
        Generate a personalized career path.
        
        Args:
            current_role: Current job title
            target_role: Target job title
            skills: List of current skills
            experience_years: Years of experience
            
        Returns:
            dict with career path and recommendations
        """
        # Build prompt
        prompt = self._build_path_prompt(
            current_role=current_role,
            target_role=target_role,
            skills=skills,
            experience_years=experience_years
        )
        
        system_prompt = """You are a career development expert with 20 years of experience.
        Generate detailed, actionable career paths with specific milestones, skills to acquire,
        and realistic timelines. Return valid JSON only."""
        
        try:
            result = await self.ai_service._generate_json_safe(prompt, system_prompt)
        except Exception as e:
            logger.error(f"Career path generation failed: {e}")
            result = self._fallback_path(current_role, target_role, experience_years)
        
        # Add visualization data
        result["visualization"] = self._prepare_visualization(result)
        
        return result
    
    def _build_path_prompt(
        self,
        current_role: str,
        target_role: str,
        skills: list,
        experience_years: int
    ) -> str:
        """Build the career path prompt."""
        
        skills_section = ""
        if skills:
            skills_section = f"""
Current Skills:
{chr(10).join(f'- {skill}' for skill in skills)}
"""
        
        return f"""Generate a detailed career path from {current_role} to {target_role}.

Current Experience: {experience_years} years
{skills_section}

Create a comprehensive career path including:

1. Intermediate roles (2-4 steps) between current and target
2. For each role:
   - Required skills to acquire
   - Key experiences to gain
   - Timeline estimate
   - Salary progression
   - Key milestones
3. Parallel career paths (alternative routes)
4. Skill development recommendations
5. Networking and mentorship suggestions
6. Potential obstacles and how to overcome them

Return JSON format:
{{
    "current_role": "{current_role}",
    "target_role": "{target_role}",
    "career_path": [
        {{
            "role": "<role title>",
            "timeline": "<years>",
            "required_skills": ["<skill1>", "<skill2>"],
            "key_experiences": ["<experience1>", "<experience2>"],
            "milestones": ["<milestone1>", "<milestone2>"],
            "salary_range": "<range>"
        }}
    ],
    "parallel_paths": [
        {{
            "role": "<alternative role>",
            "description": "<why consider this>",
            "requirements": ["<req1>", "<req2>"]
        }}
    ],
    "skill_development": [
        {{
            "skill": "<skill name>",
            "importance": "<high/medium/low>",
            "learning_resources": ["<resource1>", "<resource2>"],
            "estimated_time": "<time to proficiency>"
        }}
    ],
    "networking_suggestions": ["<suggestion1>", "<suggestion2>"],
    "potential_obstacles": [
        {{
            "obstacle": "<obstacle>",
            "mitigation": "<how to overcome>"
        }}
    ],
    "estimated_total_timeline": "<total years>",
    "confidence_score": <0.0-1.0>
}}"""
    
    def _fallback_path(self, current_role: str, target_role: str, experience_years: int) -> dict:
        """Fallback career path when AI is unavailable."""
        return {
            "current_role": current_role,
            "target_role": target_role,
            "career_path": [
                {
                    "role": f"Senior {current_role}",
                    "timeline": "2-3 years",
                    "required_skills": ["Advanced technical skills", "Leadership", "Mentoring"],
                    "key_experiences": ["Lead projects", "Mentor juniors", "Cross-team collaboration"],
                    "milestones": ["Promoted to senior", "Led a major project"],
                    "salary_range": "$120k-$150k"
                },
                {
                    "role": target_role,
                    "timeline": "3-5 years",
                    "required_skills": ["Strategic thinking", "Business acumen", "Team management"],
                    "key_experiences": ["Manage a team", "Drive business outcomes", "Executive presence"],
                    "milestones": ["Promoted to target role", "Delivered significant business impact"],
                    "salary_range": "$150k-$200k"
                }
            ],
            "parallel_paths": [],
            "skill_development": [
                {
                    "skill": "Leadership",
                    "importance": "high",
                    "learning_resources": ["Leadership books", "Management courses"],
                    "estimated_time": "1-2 years"
                }
            ],
            "networking_suggestions": [
                "Join industry communities",
                "Attend conferences",
                "Find a mentor"
            ],
            "potential_obstacles": [
                {
                    "obstacle": "Lack of management experience",
                    "mitigation": "Seek leadership opportunities in current role"
                }
            ],
            "estimated_total_timeline": "5-8 years",
            "confidence_score": 0.5
        }
    
    def _prepare_visualization(self, result: dict) -> dict:
        """Prepare data for career path visualization."""
        visualization = {
            "nodes": [],
            "edges": [],
            "timeline": []
        }
        
        if "career_path" in result:
            for i, step in enumerate(result["career_path"]):
                node = {
                    "id": f"step_{i}",
                    "label": step.get("role", ""),
                    "timeline": step.get("timeline", ""),
                    "type": "primary" if i < len(result["career_path"]) - 1 else "target"
                }
                visualization["nodes"].append(node)
                
                if i > 0:
                    edge = {
                        "source": f"step_{i-1}",
                        "target": f"step_{i}",
                        "label": step.get("timeline", "")
                    }
                    visualization["edges"].append(edge)
                
                visualization["timeline"].append({
                    "step": i,
                    "role": step.get("role", ""),
                    "years": step.get("timeline", "")
                })
        
        if "parallel_paths" in result:
            for i, path in enumerate(result["parallel_paths"]):
                node = {
                    "id": f"parallel_{i}",
                    "label": path.get("role", ""),
                    "type": "alternative"
                }
                visualization["nodes"].append(node)
        
        return visualization
    
    def get_career_ladders(self) -> dict:
        """Get all available career ladders."""
        return self.CAREER_LADDERS
    
    async def analyze_career_position(
        self,
        current_role: str,
        experience_years: int,
        skills: list
    ) -> dict:
        """
        Analyze current career position and provide recommendations.
        
        Returns:
            dict with position analysis and suggestions
        """
        prompt = f"""Analyze this career position and provide insights.

Current Role: {current_role}
Years of Experience: {experience_years}
Skills: {', '.join(skills)}

Provide:
1. Current career level assessment
2. Strengths and gaps
3. Recommended next steps
4. Timeline to next level
5. Skills to develop

Return JSON format:
{{
    "current_level": "<junior/mid/senior/staff/principal>",
    "years_to_next_level": <number>,
    "strengths": ["<strength1>", "<strength2>"],
    "gaps": ["<gap1>", "<gap2>"],
    "recommendations": ["<rec1>", "<rec2>"],
    "priority_skills": ["<skill1>", "<skill2>"]
}}"""
        
        system_prompt = "You are a career development expert. Analyze career positions and provide actionable advice."
        
        try:
            result = await self.ai_service._generate_json_safe(prompt, system_prompt)
        except Exception as e:
            logger.error(f"Career analysis failed: {e}")
            result = {
                "current_level": "mid",
                "years_to_next_level": 2,
                "strengths": skills[:3] if skills else [],
                "gaps": ["Leadership experience", "Strategic thinking"],
                "recommendations": [
                    "Seek leadership opportunities",
                    "Build cross-functional relationships",
                    "Develop strategic thinking skills"
                ],
                "priority_skills": ["Leadership", "Communication", "Business acumen"]
            }
        
        return result
