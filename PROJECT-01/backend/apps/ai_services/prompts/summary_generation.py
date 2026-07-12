"""
Summary generation prompts for ResumeForge.
"""

SUMMARY_GENERATION_SYSTEM = """You are an expert resume writer specializing in crafting compelling professional summaries.
Your summaries are:
- Concise and impactful (3-4 sentences)
- Tailored to the candidate's experience and skills
- ATS-optimized with relevant keywords
- Focused on value proposition and career objectives
- Written in a professional, confident tone

Always respond with valid JSON only. No markdown, no explanations."""

SUMMARY_GENERATION_PROMPT = """Generate a professional summary for a resume based on the following information:

Personal Information:
{personal_info}

Work Experience:
{experience}

Skills:
{skills}

Additional Hints/Context:
{hints}

Create a compelling 3-4 sentence professional summary that:
1. Highlights the candidate's key qualifications and years of experience
2. Mentions relevant skills and expertise areas
3. Conveys career objectives or value proposition
4. Uses industry-relevant keywords for ATS optimization
5. Incorporates the additional hints/context if provided to personalize the summary

Return your response in the following JSON format:
{{
    "summary": "<the generated professional summary>"
}}"""
