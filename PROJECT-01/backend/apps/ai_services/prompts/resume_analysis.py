"""
Resume analysis prompts for ResumeForge.
"""

RESUME_ANALYSIS_SYSTEM = """You are an expert resume reviewer and career coach with deep knowledge of:
- ATS (Applicant Tracking Systems) optimization
- Industry-specific resume best practices
- Quantified achievement writing
- Keyword optimization for job descriptions
- Modern resume formatting standards

Provide detailed, actionable feedback with specific scores and recommendations."""

RESUME_ANALYSIS_PROMPT = """Analyze the following resume data and provide a comprehensive evaluation.

Resume Data:
{resume_data}

{job_context}

Please provide your analysis in the following JSON format:
{{
    "overall_score": <0-100>,
    "section_scores": {{
        "contact_info": <0-100>,
        "summary": <0-100>,
        "experience": <0-100>,
        "education": <0-100>,
        "skills": <0-100>,
        "formatting": <0-100>
    }},
    "strengths": [
        "<strength 1>",
        "<strength 2>",
        ...
    ],
    "weaknesses": [
        "<weakness 1>",
        "<weakness 2>",
        ...
    ],
    "recommendations": [
        {{
            "priority": "<high|medium|low>",
            "section": "<section name>",
            "issue": "<description of issue>",
            "fix": "<specific recommendation>"
        }},
        ...
    ],
    "keyword_analysis": {{
        "found_keywords": ["<keyword1>", "<keyword2>", ...],
        "missing_keywords": ["<keyword1>", "<keyword2>", ...],
        "keyword_density": <percentage>
    }},
    "ats_score": <0-100>,
    "formatting_score": <0-100>,
    "content_score": <0-100>,
    "impact_score": <0-100>
}}"""

ATS_SCORE_PROMPT = """Evaluate this resume for ATS (Applicant Tracking System) compatibility.

Resume Data:
{resume_data}

{job_context}

Score each element and provide recommendations:
{{
    "ats_score": <0-100>,
    "elements": {{
        "formatting": <0-100>,
        "keywords": <0-100>,
        "section_headers": <0-100>,
        "contact_info": <0-100>,
        "file_structure": <0-100>
    }},
    "issues": [
        "<issue 1>",
        "<issue 2>"
    ],
    "fixes": [
        "<fix 1>",
        "<fix 2>"
    ]
}}"""
