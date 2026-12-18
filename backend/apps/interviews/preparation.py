"""
Interview Preparation AI for ResumeForge.
Generates personalized interview questions and coaching.
"""

import json
import logging
from typing import Any
from datetime import datetime

from django.db import models
from django.conf import settings

logger = logging.getLogger(__name__)


class InterviewPreparationAI:
    """AI-powered interview preparation coach."""
    
    QUESTION_TYPES = {
        "behavioral": {
            "description": "Questions about past behavior and experiences",
            "method": "STAR (Situation, Task, Action, Result)",
            "examples": [
                "Tell me about a time when you faced a challenging technical problem.",
                "Describe a situation where you had to work with a difficult team member.",
                "Give an example of a project you led from start to finish."
            ]
        },
        "technical": {
            "description": "Questions about technical knowledge and skills",
            "method": "Problem-solving + Code implementation",
            "examples": [
                "How would you design a scalable system for X?",
                "Explain the difference between X and Y.",
                "Write code to solve this problem."
            ]
        },
        "situational": {
            "description": "Hypothetical scenarios and how you'd handle them",
            "method": "Think through approach + Consider trade-offs",
            "examples": [
                "What would you do if you disagreed with a technical decision?",
                "How would you handle a tight deadline with competing priorities?",
                "What would you do if you found a critical bug in production?"
            ]
        },
        "culture_fit": {
            "description": "Questions about values, work style, and culture",
            "method": "Be authentic + Show alignment",
            "examples": [
                "Why do you want to work at this company?",
                "What's your ideal work environment?",
                "How do you handle work-life balance?"
            ]
        },
        "leadership": {
            "description": "Questions about leadership and influence",
            "method": "Demonstrate impact + Show growth mindset",
            "examples": [
                "Tell me about a time you influenced without authority.",
                "How do you mentor junior engineers?",
                "Describe your leadership philosophy."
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
    
    async def generate_questions(
        self,
        resume_data: dict,
        job_description: str,
        question_types: list = None,
        question_count: int = 5
    ) -> dict:
        """
        Generate personalized interview questions.
        
        Args:
            resume_data: Candidate's resume data
            job_description: Target job description
            question_types: Types of questions to generate
            question_count: Number of questions per type
            
        Returns:
            dict with questions and preparation tips
        """
        if question_types is None:
            question_types = ["behavioral", "technical"]
        
        # Extract topics from resume
        topics = self._extract_topics(resume_data)
        
        # Build prompt
        prompt = self._build_question_prompt(
            resume_data=resume_data,
            job_description=job_description,
            question_types=question_types,
            question_count=question_count,
            topics=topics
        )
        
        system_prompt = """You are an expert interview coach with 15 years of experience 
        at FAANG companies. Generate realistic, challenging interview questions that 
        assess both technical skills and cultural fit. Return valid JSON only."""
        
        try:
            result = await self.ai_service._generate_json_safe(prompt, system_prompt)
        except Exception as e:
            logger.error(f"Question generation failed: {e}")
            result = self._fallback_questions(question_types, question_count)
        
        # Add preparation tips
        result["preparation_tips"] = self._generate_preparation_tips(result)
        result["interview_tips"] = self._generate_interview_tips()
        
        return result
    
    def _extract_topics(self, resume_data: dict) -> list:
        """Extract key topics from resume for question generation."""
        topics = []
        
        # Extract from experience
        if "experience" in resume_data:
            for exp in resume_data["experience"][:3]:
                if "highlights" in exp:
                    topics.extend(exp["highlights"][:2])
        
        # Extract from skills
        if "skills" in resume_data:
            skills = resume_data["skills"]
            if isinstance(skills, list):
                topics.extend([s.get("name", s) if isinstance(s, dict) else str(s) 
                             for s in skills[:5]])
        
        # Extract from projects
        if "projects" in resume_data:
            for project in resume_data["projects"][:2]:
                if "description" in project:
                    topics.append(project["description"])
        
        return topics[:10]  # Limit to 10 topics
    
    def _build_question_prompt(
        self,
        resume_data: dict,
        job_description: str,
        question_types: list,
        question_count: int,
        topics: list
    ) -> str:
        """Build the question generation prompt."""
        
        topics_section = ""
        if topics:
            topics_section = f"""
Key Topics from Resume:
{chr(10).join(f'- {topic}' for topic in topics)}

Generate questions that probe deeper into these experiences and skills.
"""
        
        jd_section = ""
        if job_description:
            jd_section = f"""
Job Description:
{job_description}

Focus on questions relevant to the role requirements.
"""
        
        return f"""Generate {question_count} interview questions for each type: {', '.join(question_types)}

Candidate Resume:
{json.dumps(resume_data, indent=2)}

{jd_section}
{topics_section}

For each question, provide:
1. The question text
2. Question type (behavioral/technical/situational/culture_fit/leadership)
3. Expected key points in the answer
4. Follow-up questions (2-3)
5. Red flags to watch for
6. Sample strong answer outline

Return JSON format:
{{
    "questions": [
        {{
            "question_type": "<type>",
            "question_text": "<question>",
            "expected_points": ["<point1>", "<point2>"],
            "follow_up_questions": ["<follow1>", "<follow2>"],
            "red_flags": ["<flag1>", "<flag2>"],
            "sample_answer_outline": "<outline>"
        }}
    ],
    "difficulty_level": "<easy/medium/hard>",
    "estimated_duration_minutes": <number>
}}"""
    
    def _fallback_questions(self, question_types: list, question_count: int) -> dict:
        """Fallback questions when AI is unavailable."""
        questions = []
        
        for q_type in question_types:
            if q_type in self.QUESTION_TYPES:
                type_info = self.QUESTION_TYPES[q_type]
                for i in range(min(question_count, len(type_info["examples"]))):
                    questions.append({
                        "question_type": q_type,
                        "question_text": type_info["examples"][i],
                        "expected_points": ["Relevant experience", "Specific examples", "Quantified results"],
                        "follow_up_questions": [
                            "Can you provide more details?",
                            "What was the outcome?",
                            "What would you do differently?"
                        ],
                        "red_flags": ["Vague answers", "No specific examples", "Blaming others"],
                        "sample_answer_outline": "Use STAR method to structure your response"
                    })
        
        return {
            "questions": questions,
            "difficulty_level": "medium",
            "estimated_duration_minutes": len(questions) * 5
        }
    
    def _generate_preparation_tips(self, result: dict) -> list:
        """Generate preparation tips based on questions."""
        tips = []
        
        if "questions" in result:
            q_types = set(q.get("question_type") for q in result["questions"])
            
            if "behavioral" in q_types:
                tips.append("Prepare STAR stories for behavioral questions")
                tips.append("Have 3-5 ready stories that demonstrate different skills")
            
            if "technical" in q_types:
                tips.append("Review core technical concepts for the role")
                tips.append("Practice coding problems on a whiteboard or IDE")
            
            if "leadership" in q_types:
                tips.append("Prepare examples of influence and mentorship")
                tips.append("Think about how you've grown others' careers")
        
        tips.append("Research the company's mission, values, and recent news")
        tips.append("Prepare thoughtful questions to ask the interviewer")
        tips.append("Practice your answers out loud, not just in your head")
        
        return tips
    
    def _generate_interview_tips(self) -> dict:
        """Generate general interview tips."""
        return {
            "before_interview": [
                "Research the company thoroughly (products, culture, recent news)",
                "Review the job description and match your experience",
                "Prepare a 30-second elevator pitch about yourself",
                "Test your technology (camera, microphone, internet) for virtual interviews",
                "Prepare a quiet, professional environment"
            ],
            "during_interview": [
                "Listen carefully to the full question before answering",
                "Use the STAR method for behavioral questions",
                "Be specific with examples and quantified results",
                "Show enthusiasm and genuine interest",
                "Ask thoughtful questions about the role and team"
            ],
            "after_interview": [
                "Send a thank-you email within 24 hours",
                "Reference specific topics discussed in the interview",
                "Reiterate your interest and qualifications",
                "Follow up if you haven't heard back within the stated timeline"
            ],
            "body_language": [
                "Maintain eye contact (look at camera for virtual interviews)",
                "Sit up straight and show engaged posture",
                "Use hand gestures naturally to emphasize points",
                "Smile and show positive energy",
                "Nod to show you're actively listening"
            ]
        }
    
    async def generate_practice_scenarios(
        self,
        resume_data: dict,
        job_description: str,
        scenario_count: int = 3
    ) -> dict:
        """
        Generate practice interview scenarios.
        
        Returns:
            dict with scenarios and practice exercises
        """
        prompt = f"""Generate {scenario_count} realistic interview practice scenarios.

Candidate Resume:
{json.dumps(resume_data, indent=2)}

Job Description:
{job_description}

For each scenario, provide:
1. Company background
2. Interviewer persona
3. Interview flow
4. Specific questions that might be asked
5. Ideal responses
6. Common mistakes to avoid

Return JSON format:
{{
    "scenarios": [
        {{
            "company_name": "<company>",
            "role": "<role>",
            "interviewer_persona": "<persona>",
            "interview_flow": ["<step1>", "<step2>"],
            "questions": ["<q1>", "<q2>"],
            "ideal_responses": ["<r1>", "<r2>"],
            "mistakes_to_avoid": ["<m1>", "<m2>"]
        }}
    ]
}}"""
        
        system_prompt = "You are a career coach creating realistic interview practice scenarios."
        
        try:
            result = await self.ai_service._generate_json_safe(prompt, system_prompt)
        except Exception as e:
            logger.error(f"Scenario generation failed: {e}")
            result = {"scenarios": []}
        
        return result
