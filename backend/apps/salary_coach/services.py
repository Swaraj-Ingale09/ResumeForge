"""
AI-powered Salary Negotiation Coach service.
Generates negotiation scripts, market analysis, and practice feedback.
"""

import json
import logging
from typing import Any

logger = logging.getLogger(__name__)


def _call_ai(prompt: str, system_prompt: str = "") -> str:
    """
    Call the centralized AI service with fallback chain.
    This replaces the isolated provider implementations.
    """
    try:
        from apps.ai_services.services import AIService

        ai_service = AIService()

        # Use asyncio.run for synchronous context
        import asyncio
        try:
            result = asyncio.run(
                ai_service._generate_json_safe(prompt, system_prompt)
            )
        except RuntimeError:
            # Already inside an event loop — use a thread
            import concurrent.futures
            with concurrent.futures.ThreadPoolExecutor(max_workers=1) as pool:
                result = pool.submit(
                    asyncio.run,
                    ai_service._generate_json_safe(prompt, system_prompt)
                ).result()

        # If result is a dict, convert to string for backward compatibility
        if isinstance(result, dict):
            return json.dumps(result)
        return str(result)

    except Exception as e:
        logger.error(f"AI service call failed: {e}")
        raise


def generate_market_context(
    role: str, company: str, offered_salary: float
) -> dict[str, Any]:
    """Generate market intelligence context for a role/company/salary."""
    prompt = f"""You are a salary negotiation expert. Analyze this offer:

Role: {role}
Company: {company}
Offered Salary: ${offered_salary:,.2f}

Provide a JSON response with the following fields (no markdown, just raw JSON):
{{
    "market_salary_min": <number>,
    "market_salary_max": <number>,
    "market_salary_median": <number>,
    "percentile_rank": "<string like '25th', '50th', '75th'>",
    "negotiation_leverage": "<high/medium/low>",
    "key_factors": ["<factor1>", "<factor2>", "<factor3>"],
    "recommended_range_min": <number>,
    "recommended_range_max": <number>,
    "company_funding_stage": "<string>",
    "market_demand": "<high/medium/low>"
}}

Return ONLY valid JSON, no other text."""

    try:
        raw = _call_ai(prompt)
        import json

        cleaned = raw.strip()
        if cleaned.startswith("```"):
            cleaned = cleaned.split("\n", 1)[1]
            if cleaned.endswith("```"):
                cleaned = cleaned[: -3].strip()
        return json.loads(cleaned)
    except Exception as e:
        logger.error(f"Market context generation failed: {e}")
        return {
            "market_salary_min": offered_salary * 0.85,
            "market_salary_max": offered_salary * 1.25,
            "market_salary_median": offered_salary * 1.05,
            "percentile_rank": "50th",
            "negotiation_leverage": "medium",
            "key_factors": [
                "Market rate data",
                "Company budget",
                "Your experience level",
            ],
            "recommended_range_min": offered_salary * 1.0,
            "recommended_range_max": offered_salary * 1.20,
            "company_funding_stage": "unknown",
            "market_demand": "medium",
        }


SCRIPT_PROMPTS = {
    "opening": """Write a professional salary negotiation opening pitch for:
Role: {role}
Company: {company}
Offered: ${offered:,.2f}
Market Range: ${market_min:,.2f} - ${market_max:,.2f}
Leverage: {leverage}

Key points to cover:
- Express enthusiasm for the role
- Reference market data
- State your value proposition
- Set the tone for collaboration, not confrontation

Keep it under 200 words. Professional and confident tone.""",
    "counter": """Write a counter-offer script for salary negotiation:
Role: {role}
Company: {company}
Offered: ${offered:,.2f}
Market Range: ${market_min:,.2f} - ${market_max:,.2f}
Recommended Target: ${target:,.2f}
Leverage: {leverage}

Structure:
1. Thank them for the offer
2. Express genuine excitement
3. Present your counter with market justification
4. Mention specific value you bring
5. Open dialogue

Keep it under 250 words. Assertive but collaborative.""",
    "closing": """Write a closing script to finalize a salary negotiation:
Role: {role}
Company: {company}
Final Agreed: ${final:,.2f}
Original Offer: ${offered:,.2f}

Cover:
- Express satisfaction with the outcome
- Confirm key terms
- Ask about next steps
- Maintain positive relationship

Keep it under 150 words. Warm and professional.""",
    "objection_handling": """Write objection handling responses for salary negotiation:
Role: {role}
Company: {company}
Offered: ${offered:,.2f}
Market Range: ${market_min:,.2f} - ${market_max:,.2f}

Handle these common objections:
1. "We don't have budget for that"
2. "This is our standard offer"
3. "You're asking for too much"
4. "We need to stay within band"
5. "Benefits make up for the salary"

For each, provide a brief, professional rebuttal. Total under 400 words.""",
}


def generate_script(
    script_type: str,
    role: str,
    company: str,
    offered_salary: float,
    market_data: dict,
) -> tuple[str, float]:
    """Generate a negotiation script of the given type. Returns (content, confidence_score)."""
    prompt_template = SCRIPT_PROMPTS.get(script_type)
    if not prompt_template:
        raise ValueError(f"Unknown script type: {script_type}")

    prompt = prompt_template.format(
        role=role,
        company=company,
        offered=offered_salary,
        market_min=market_data.get("market_salary_min", offered_salary),
        market_max=market_data.get("market_salary_max", offered_salary),
        target=market_data.get("recommended_range_max", offered_salary * 1.15),
        leverage=market_data.get("negotiation_leverage", "medium"),
        final=offered_salary,
    )

    try:
        content = _call_ai(prompt)
        confidence = 0.85 if market_data.get("negotiation_leverage") == "high" else 0.75
        return content, confidence
    except Exception as e:
        logger.error(f"Script generation failed for {script_type}: {e}")
        return _fallback_script(script_type, role, company, offered_salary, market_data)


def _fallback_script(
    script_type: str,
    role: str,
    company: str,
    offered_salary: float,
    market_data: dict,
) -> tuple[str, float]:
    """Fallback scripts when AI is unavailable."""
    market_min = market_data.get("market_salary_min", offered_salary)
    market_max = market_data.get("market_salary_max", offered_salary)

    fallbacks = {
        "opening": (
            f"Thank you so much for extending this offer for the {role} position at {company}. "
            f"I'm genuinely excited about the opportunity to contribute to the team. "
            f"After researching the market, I've found that the typical range for this role "
            f"is ${market_min:,.0f} to ${market_max:,.0f}. Given my experience and the value "
            f"I'd bring, I'd love to discuss how we can arrive at a compensation package "
            f"that reflects both the market rate and my contributions.",
            0.70,
        ),
        "counter": (
            f"I appreciate the offer of ${offered_salary:,.0f} for the {role} role at {company}. "
            f"I'm very enthusiastic about this opportunity. Based on my research of market rates "
            f"for similar positions, which range from ${market_min:,.0f} to ${market_max:,.0f}, "
            f"and considering my [specific skills/experience], I'd like to discuss a base salary "
            f"of ${market_data.get('recommended_range_max', offered_salary * 1.15):,.0f}. "
            f"I believe this reflects the value I'll bring to the team.",
            0.70,
        ),
        "closing": (
            f"Thank you for working with me on this. I'm pleased with the final compensation "
            f"package and excited to move forward with the {role} position at {company}. "
            f"Could you confirm the key terms we've agreed on, and let me know the next steps "
            f"for onboarding? I look forward to contributing to the team's success.",
            0.75,
        ),
        "objection_handling": (
            f"Common objections and responses:\n\n"
            f"1. 'We don't have budget' → 'I understand budget constraints. Could we explore "
            f"other components like a signing bonus, additional equity, or a performance review "
            f"in 6 months?'\n\n"
            f"2. 'This is standard' → 'I appreciate that. However, market data shows the range "
            f"is ${market_min:,.0f}-${market_max:,.0f}. Can we find middle ground?'\n\n"
            f"3. 'Too much' → 'I understand. Let me share the market data I've referenced and "
            f"discuss what would work for both of us.'\n\n"
            f"4. 'Stay within band' → 'I respect that. Could we consider a higher band level "
            f"or additional benefits to close the gap?'\n\n"
            f"5. 'Benefits compensate' → 'Benefits are important. Could we see the total "
            f"compensation breakdown to evaluate fairly?'",
            0.65,
        ),
    }

    return fallbacks.get(script_type, ("Script not available.", 0.0))


def generate_practice_feedback(
    user_response: str,
    script_type: str,
    role: str,
    company: str,
    offered_salary: float,
) -> dict[str, Any]:
    """Generate AI feedback on a user's negotiation practice response."""
    prompt = f"""You are a salary negotiation coach. A user is practicing their negotiation.

Context:
- Role: {role}
- Company: {company}
- Offered Salary: ${offered_salary:,.2f}
- Practice Scenario: {script_type.replace('_', ' ')}

User's response:
"{user_response}"

Provide feedback in this JSON format (no markdown, raw JSON):
{{
    "score": <1-10>,
    "strengths": ["<strength1>", "<strength2>"],
    "improvements": ["<improvement1>", "<improvement2>"],
    "better_response": "<suggested improved version of their response>",
    "tone_analysis": "<professional/assertive/too_passive/too_aggressive>",
    "key_points_missed": ["<point1>", "<point2>"]
}}

Return ONLY valid JSON, no other text."""

    try:
        raw = _call_ai(prompt)
        import json

        cleaned = raw.strip()
        if cleaned.startswith("```"):
            cleaned = cleaned.split("\n", 1)[1]
            if cleaned.endswith("```"):
                cleaned = cleaned[: -3].strip()
        return json.loads(cleaned)
    except Exception as e:
        logger.error(f"Practice feedback generation failed: {e}")
        return {
            "score": 6,
            "strengths": ["Attempted to address the scenario"],
            "improvements": [
                "Add more specific market data references",
                "Be more assertive in your ask",
            ],
            "better_response": f"Thank you for sharing that. Based on market data, "
            f"the typical range for this role is higher. Let me explain my reasoning...",
            "tone_analysis": "neutral",
            "key_points_missed": ["Market data reference", "Value proposition"],
        }
