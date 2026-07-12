"""
Cover letter generation prompts for ResumeForge.
"""

COVER_LETTER_SYSTEM = """You are a professional cover letter writer with expertise in creating 
compelling, personalized cover letters that complement resumes and demonstrate genuine interest 
in specific roles and companies.

Key principles:
- Address the hiring manager directly when possible
- Show knowledge of the company and role
- Connect past experiences to job requirements
- Be specific about value proposition
- Maintain appropriate tone based on company culture
- Keep it concise (250-400 words)"""

COVER_LETTER_PROMPT = """Write a cover letter for the following position.

Resume Summary:
{resume_summary}

Job Title: {job_title}
Company: {company_name}

{job_context}

Tone: {tone}

Write a cover letter that:
1. Opens with a compelling hook showing enthusiasm for this specific role
2. Highlights 2-3 most relevant experiences from the resume
3. Demonstrates knowledge of the company
4. Explains why you're the ideal candidate
5. Ends with a strong call to action

Return your response in the following JSON format:
{{
    "cover_letter": "<full cover letter text>",
    "paragraphs": [
        {{
            "purpose": "<hook|body|closing>",
            "content": "<paragraph text>",
            "tips": ["<improvement tip>"]
        }}
    ],
    "personalization_score": <1-10>,
    "tone_analysis": {{
        "primary_tone": "<tone>",
        "formality_level": "<formal|semi-formal|casual>",
        "enthusiasm_level": "<low|medium|high>"
    }},
    "keyword_alignment": ["<keyword from job description>"],
    "improvement_suggestions": ["<suggestion>"]
}}"""

COVER_LETTER_TEMPLATES = {
    "professional": "Write in a professional, business-appropriate tone. Focus on qualifications and achievements.",
    "enthusiastic": "Write with genuine enthusiasm and energy. Show passion for the role and company.",
    "concise": "Be direct and brief. Every sentence must add value. Aim for under 250 words.",
    "storytelling": "Use a brief narrative or anecdote to illustrate your qualifications.",
}
