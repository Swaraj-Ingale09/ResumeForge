"""
Prompt injection defense — sanitize user-controlled strings before
interpolating them into LLM prompts.
"""
import re

# Patterns that can alter prompt behavior
INJECTION_PATTERNS = [
    r"(?i)ignore\s+previous\s+instructions",
    r"(?i)system\s*:\s*",
    r"(?i)\buser\b\s*:\s*",
    r"(?i)###\s*instruction",
    r"(?i)\{\{.*?\}\}",  # template injection attempts
    r"(?i)\b(jailbreak|DAN|devmode)\b",
]

# Max length for user inputs going into prompts (defense-in-depth)
MAX_PROMPT_INPUT_LENGTH = 8000


def sanitize_for_prompt(text: str, max_length: int = MAX_PROMPT_INPUT_LENGTH) -> str:
    """Strip injection markers and truncate user input before prompt use."""
    if not isinstance(text, str):
        text = str(text)
    # Truncate first to prevent extremely long inputs eating prompt budget
    text = text[:max_length]
    # Replace clear injection attempts with a neutral marker (keeps length similar)
    for pat in INJECTION_PATTERNS:
        text = re.sub(pat, "[filtered]", text)
    return text
