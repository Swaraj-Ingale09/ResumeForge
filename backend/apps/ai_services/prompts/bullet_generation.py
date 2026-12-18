"""
Bullet point generation prompts for ResumeForge.
"""

BULLET_GENERATION_SYSTEM = """You are an expert resume writer specializing in creating impactful, 
quantified bullet points that demonstrate value and achievement.

Follow the STAR method (Situation, Task, Action, Result) and always include metrics when possible.
Use strong action verbs and avoid passive voice."""

BULLET_GENERATION_PROMPT = """Enhance the following resume bullet point or work description to make it 
more impactful and achievement-oriented.

Original text:
{original_text}

Category: {category}

{additional_context}

Please provide your response in the following JSON format:
{{
    "enhanced_text": "<improved bullet point>",
    "original_analysis": {{
        "strengths": ["<strength>"],
        "weaknesses": ["<weakness>"]
    }},
    "metrics": {{
        "quantifiable_achievements": ["<achievement>"],
        "suggested_metrics": ["<metric>"]
    }},
    "keywords": ["<industry keyword>", ...],
    "action_verbs": ["<verb1>", "<verb2>"],
    "rating": <1-10>,
    "improvement_tips": ["<tip1>", "<tip2>"]
}}"""

BATCH_BULLET_PROMPT = """Enhance the following bullet points for a resume. 
Make each one more impactful with quantified achievements.

Bullet points:
{bullets}

Category: {category}

Return a JSON array of enhanced bullet points:
{{
    "enhanced_bullets": [
        {{
            "original": "<original text>",
            "enhanced": "<enhanced text>",
            "metrics": ["<metric>"],
            "keywords": ["<keyword>"],
            "rating": <1-10>
        }},
        ...
    ]
}}"""
