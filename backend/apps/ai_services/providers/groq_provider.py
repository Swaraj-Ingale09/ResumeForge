"""
Groq AI provider for ResumeForge.
Uses Groq's free-tier LPU inference for fast, free LLM inference.
API: https://api.groq.com/openai/v1 (OpenAI-compatible)
"""

import json
import asyncio
import logging
import re
from typing import Any

import httpx

logger = logging.getLogger(__name__)

MAX_RETRIES = 3
RETRY_BACKOFF = 1.0


class GroqProvider:
    """Groq cloud LLM provider — fast, free tier available."""

    def __init__(self, api_key: str, model: str = "qwen/qwen3.6-27b"):
        self.api_key = api_key
        self.model = model
        self.base_url = "https://api.groq.com/openai/v1"
        self.timeout = 60.0
        # Qwen3.6 supports native JSON mode and reasoning_effort
        self.supports_json_mode = "qwen" in model.lower()
        self.supports_reasoning_effort = "qwen" in model.lower()

    async def generate(self, prompt: str, system_prompt: str = "", **kwargs: Any) -> str:
        """Generate text using Groq API (OpenAI-compatible) with retry."""
        messages = []
        if system_prompt:
            messages.append({"role": "system", "content": system_prompt})
        messages.append({"role": "user", "content": prompt})

        payload = {
            "model": self.model,
            "messages": messages,
            "temperature": kwargs.get("temperature", 0.7),
            "top_p": kwargs.get("top_p", 0.9),
            "max_tokens": kwargs.get("max_tokens", 2048),
        }

        # Enable native JSON mode for Qwen models
        if kwargs.get("json_mode") and self.supports_json_mode:
            payload["response_format"] = {"type": "json_object"}

        # Disable thinking mode for faster, cheaper responses
        if self.supports_reasoning_effort and not kwargs.get("enable_thinking"):
            payload["reasoning_effort"] = "none"

        headers = {
            "Authorization": f"Bearer {self.api_key}",
            "Content-Type": "application/json",
        }

        last_error = None
        for attempt in range(MAX_RETRIES):
            try:
                async with httpx.AsyncClient(timeout=self.timeout) as client:
                    response = await client.post(
                        f"{self.base_url}/chat/completions",
                        json=payload,
                        headers=headers,
                    )
                    if response.status_code == 429:
                        wait = RETRY_BACKOFF * (2 ** attempt)
                        logger.warning(f"Groq rate limit hit, retrying in {wait}s (attempt {attempt + 1}/{MAX_RETRIES})")
                        await asyncio.sleep(wait)
                        continue
                    if response.status_code >= 500:
                        wait = RETRY_BACKOFF * (2 ** attempt)
                        logger.warning(f"Groq server error {response.status_code}, retrying in {wait}s")
                        await asyncio.sleep(wait)
                        continue
                    response.raise_for_status()
                    data = response.json()
                    return data["choices"][0]["message"]["content"]
            except httpx.TimeoutException as e:
                last_error = e
                wait = RETRY_BACKOFF * (2 ** attempt)
                logger.warning(f"Groq timeout, retrying in {wait}s (attempt {attempt + 1}/{MAX_RETRIES})")
                await asyncio.sleep(wait)
                continue
            except httpx.HTTPStatusError as e:
                if e.response.status_code in (400, 401, 403, 404):
                    logger.error(f"Groq fatal error: {e.response.status_code} - {e.response.text}")
                    raise ValueError(f"Groq API error: {e.response.status_code}") from e
                last_error = e
                wait = RETRY_BACKOFF * (2 ** attempt)
                logger.warning(f"Groq HTTP error {e.response.status_code}, retrying in {wait}s")
                await asyncio.sleep(wait)
                continue
            except httpx.RequestError as e:
                last_error = e
                wait = RETRY_BACKOFF * (2 ** attempt)
                logger.warning(f"Groq connection error, retrying in {wait}s (attempt {attempt + 1}/{MAX_RETRIES})")
                await asyncio.sleep(wait)
                continue

        logger.error(f"Groq failed after {MAX_RETRIES} attempts: {last_error}")
        raise ConnectionError(f"Groq API unavailable after {MAX_RETRIES} retries")

    def _parse_json(self, response: str) -> dict:
        """Robustly parse JSON from LLM response with multiple fallback strategies."""
        if not response or not response.strip():
            return {"error": "Empty response", "raw": ""}

        cleaned = response.strip()

        # Strategy 1: Strip markdown code fences
        cleaned = re.sub(r'^```(?:json)?\s*\n?', '', cleaned, flags=re.MULTILINE)
        cleaned = re.sub(r'\n?```\s*$', '', cleaned, flags=re.MULTILINE)
        cleaned = cleaned.strip()

        # Strategy 2: Direct parse
        try:
            return json.loads(cleaned)
        except json.JSONDecodeError:
            pass

        # Strategy 3: Find JSON object or array boundaries
        for start_char, end_char in [('{', '}'), ('[', ']')]:
            start_idx = cleaned.find(start_char)
            end_idx = cleaned.rfind(end_char)
            if start_idx != -1 and end_idx > start_idx:
                candidate = cleaned[start_idx:end_idx + 1]
                try:
                    return json.loads(candidate)
                except json.JSONDecodeError:
                    pass

        # Strategy 4: Fix common JSON issues (trailing commas, unquoted keys)
        try:
            fixed = re.sub(r',\s*([}\]])', r'\1', cleaned)
            return json.loads(fixed)
        except json.JSONDecodeError:
            pass

        logger.warning(f"Failed to parse JSON response: {response[:300]}")
        return {"error": "Invalid JSON response", "raw": response[:500]}

    async def generate_json(self, prompt: str, system_prompt: str = "", **kwargs: Any) -> dict:
        """Generate JSON response using Groq with native JSON mode and robust parsing."""
        json_system = (
            f"{system_prompt}\n\n"
            "Respond with valid JSON only. No markdown, no explanations, "
            "just the JSON object."
            if system_prompt
            else "Respond with valid JSON only. No markdown, no explanations, just the JSON object."
        )
        # Use native JSON mode when supported
        kwargs["json_mode"] = self.supports_json_mode
        response = await self.generate(prompt, json_system, **kwargs)
        return self._parse_json(response)

    def health_check(self) -> bool:
        """Check if Groq API is reachable."""
        try:
            response = httpx.get(
                f"{self.base_url}/models",
                headers={"Authorization": f"Bearer {self.api_key}"},
                timeout=5.0,
            )
            return response.status_code == 200
        except (httpx.RequestError, httpx.HTTPStatusError):
            return False
