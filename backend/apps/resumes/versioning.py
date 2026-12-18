"""
AI-Powered Resume Versioning for ResumeForge.
Automatically creates resume variants for different job types.
"""

import json
import logging
from typing import Any
from datetime import datetime

from django.db import models
from django.conf import settings

logger = logging.getLogger(__name__)


class ResumeVersionManager:
    """Manager for creating and tracking resume versions."""
    
    VARIANT_TYPES = {
        "technical": {
            "emphasize": "skills",
            "sections": ["experience", "skills", "projects"],
            "description": "Optimized for technical roles (Software Engineer, Data Scientist, DevOps)"
        },
        "management": {
            "emphasize": "leadership",
            "sections": ["experience", "education", "certifications"],
            "description": "Optimized for management roles (Engineering Manager, Director, VP)"
        },
        "startup": {
            "emphasize": "impact",
            "sections": ["experience", "projects", "skills"],
            "description": "Optimized for startup environments (fast-paced, impact-focused)"
        },
        "enterprise": {
            "emphasize": "stability",
            "sections": ["experience", "education", "certifications"],
            "description": "Optimized for enterprise/corporate roles"
        },
        "creative": {
            "emphasize": "portfolio",
            "sections": ["projects", "skills", "experience"],
            "description": "Optimized for creative roles (Designer, Marketing, Content)"
        },
    }
    
    def __init__(self):
        try:
            from apps.ai_services.services import AIService
            self.ai_service = AIService()
        except ImportError:
            logger.warning("AIService not available")
            self.ai_service = None
    
    async def create_variant(
        self,
        resume_data: dict,
        target_role: str,
        job_description: str = "",
        variant_type: str = "technical"
    ) -> dict:
        """
        Create a tailored resume variant.
        
        Args:
            resume_data: Original resume data
            target_role: Target job role
            job_description: Optional job description for tailoring
            variant_type: Type of variant to create
            
        Returns:
            dict with tailored resume and metadata
        """
        if variant_type not in self.VARIANT_TYPES:
            raise ValueError(f"Unknown variant type: {variant_type}")
        
        variant_config = self.VARIANT_TYPES[variant_type]
        
        # Build prompt for AI tailoring
        prompt = self._build_tailoring_prompt(
            resume_data=resume_data,
            target_role=target_role,
            job_description=job_description,
            variant_type=variant_type,
            variant_config=variant_config
        )
        
        system_prompt = """You are an expert resume writer specializing in tailoring resumes 
        for specific job types. Create optimized resume content that emphasizes the most 
        relevant aspects for the target role. Return valid JSON only."""
        
        try:
            result = await self.ai_service._generate_json_safe(prompt, system_prompt)
        except Exception as e:
            logger.error(f"AI tailoring failed: {e}")
            result = resume_data
        
        # Add metadata
        result["metadata"] = {
            "variant_type": variant_type,
            "target_role": target_role,
            "created_at": datetime.now().isoformat(),
            "original_sections": list(resume_data.keys()),
            "emphasized_section": variant_config["emphasize"],
        }
        
        return result
    
    def _build_tailoring_prompt(
        self,
        resume_data: dict,
        target_role: str,
        job_description: str,
        variant_type: str,
        variant_config: dict
    ) -> str:
        """Build the tailoring prompt."""
        
        jd_section = ""
        if job_description:
            jd_section = f"""
Job Description:
{job_description}

Analyze the job description to identify key requirements and tailor the resume accordingly.
"""
        
        return f"""Tailor the following resume for a {target_role} position.

Variant Type: {variant_type}
Emphasis: {variant_config['emphasis']}
Key Sections to Focus On: {', '.join(variant_config['sections'])}

Original Resume:
{json.dumps(resume_data, indent=2)}

{jd_section}

Create a tailored version that:
1. Reorders sections to prioritize the most relevant ones for {variant_type} roles
2. Rewrites bullet points to emphasize {variant_config['emphasis']}
3. Adds relevant keywords for {target_role} roles
4. Quantifies achievements where possible
5. Maintains truthfulness - don't fabricate experience

Return the complete tailored resume in the same JSON structure as the original.
"""
    
    def get_variant_types(self) -> dict:
        """Get all available variant types."""
        return self.VARIANT_TYPES
    
    async def analyze_best_variant(
        self,
        resume_data: dict,
        job_description: str
    ) -> dict:
        """
        Analyze a job description and recommend the best variant type.
        
        Returns:
            dict with recommended variant and reasoning
        """
        prompt = f"""Analyze this job description and recommend the best resume variant type.

Job Description:
{job_description}

Available Variant Types:
{json.dumps(self.VARIANT_TYPES, indent=2)}

Recommend the single best variant type and explain why.
Consider:
1. Role level (junior vs senior)
2. Industry (tech, finance, startup, enterprise)
3. Required emphasis (technical skills, leadership, impact)
4. Company culture

Return JSON:
{{
    "recommended_variant": "<variant_type>",
    "confidence": <0.0-1.0>,
    "reasoning": "<explanation>",
    "alternative_variants": ["<type1>", "<type2>"]
}}"""
        
        system_prompt = "You are a career expert. Analyze job descriptions and recommend resume strategies."
        
        try:
            result = await self.ai_service._generate_json_safe(prompt, system_prompt)
        except Exception as e:
            logger.error(f"Variant analysis failed: {e}")
            result = {
                "recommended_variant": "technical",
                "confidence": 0.5,
                "reasoning": "Default recommendation",
                "alternative_variants": ["management"]
            }
        
        return result
