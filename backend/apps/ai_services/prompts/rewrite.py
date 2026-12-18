"""
AI rewrite prompt templates for the inline copilot.
"""

REWRITE_PROMPT = """You are an expert resume writer and career coach. Rewrite the following text based on the user's request.

## Original Text
{text}

## Rewrite Instruction
{instruction}

## Rules
1. Preserve the core meaning and facts — never fabricate information
2. Keep the same approximate length unless the instruction asks to expand/shorten
3. Use strong action verbs and professional language
4. For bullet points, maintain the STAR format when possible
5. Do not add placeholder text like [Company Name] or [Date]
6. Return ONLY the rewritten text, no explanations

## Output
Return a JSON object with this exact structure:
{{
  "alternatives": [
    "First rewritten version",
    "Second rewritten version",
    "Third rewritten version"
  ]
}}

Generate 3 distinct alternatives, each with a slightly different style or emphasis."""


REWRITE_INSTRUCTIONS = {
    "improve": "Make this text more impactful, clear, and compelling. Use stronger action verbs and tighten the language.",
    "shorten": "Make this text more concise. Remove filler words and redundancy while keeping all key information.",
    "lengthen": "Expand this text with more specific details and context. Add relevant specifics that strengthen the statement.",
    "professional": "Rewrite in a formal, professional tone suitable for a corporate resume. Use industry-standard language.",
    "fix-grammar": "Fix any grammar, spelling, punctuation, and syntax errors. Improve sentence structure.",
    "add-metrics": "Rewrite to include quantifiable metrics and numbers. Use [X] or [Y%] as placeholders where specific numbers aren't available.",
    "ats-optimize": "Rewrite to be ATS-friendly. Use standard industry keywords, clear action verbs, and simple formatting that Applicant Tracking Systems can parse.",
}
