"""
Anthropic Claude provider for ResumeForge.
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


class ClaudeProvider:
    """Anthropic Claude API provider."""

    def __init__(self, api_key: str, model: str = "claude-3-opus-20240229"):
        self.api_key = api_key
        self.model = model
        self.base_url = "https://api.anthropic.com/v1"
        self.timeout = 60.0

    async def generate(self, prompt: str, system_prompt: str = "", **kwargs: Any) -> str:
        """Generate text using Claude with retry."""
        payload = {
            "model": self.model,
            "max_tokens": kwargs.get("max_tokens", 2048),
            "temperature": kwargs.get("temperature", 0.7),
            "messages": [
                {"role": "user", "content": prompt}
            ],
        }
        if system_prompt:
            payload["system"] = system_prompt

        headers = {
            "x-api-key": self.api_key,
            "anthropic-version": "2023-06-01",
            "Content-Type": "application/json",
        }

        last_error = None
        for attempt in range(MAX_RETRIES):
            try:
                async with httpx.AsyncClient(timeout=self.timeout) as client:
                    response = await client.post(
                        f"{self.base_url}/messages",
                        json=payload,
                        headers=headers,
                    )
                    if response.status_code == 429:
                        wait = RETRY_BACKOFF * (2 ** attempt)
                        logger.warning(f"Claude rate limit, retrying in {wait}s")
                        await asyncio.sleep(wait)
                        continue
                    if response.status_code >= 500:
                        wait = RETRY_BACKOFF * (2 ** attempt)
                        logger.warning(f"Claude server error {response.status_code}, retrying in {wait}s")
                        await asyncio.sleep(wait)
                        continue
                    response.raise_for_status()
                    data = response.json()
                    content = data.get("content", [])
                    if content and content[0].get("type") == "text":
                        return content[0]["text"]
                    return ""
            except httpx.TimeoutException as e:
                last_error = e
                wait = RETRY_BACKOFF * (2 ** attempt)
                logger.warning(f"Claude timeout, retrying in {wait}s")
                await asyncio.sleep(wait)
                continue
            except httpx.HTTPStatusError as e:
                if e.response.status_code in (400, 401, 403, 404):
                    raise ValueError(f"Claude API error: {e.response.status_code}") from e
                last_error = e
                wait = RETRY_BACKOFF * (2 ** attempt)
                logger.warning(f"Claude HTTP error {e.response.status_code}, retrying in {wait}s")
                await asyncio.sleep(wait)
                continue
            except httpx.RequestError as e:
                last_error = e
                wait = RETRY_BACKOFF * (2 ** attempt)
                logger.warning(f"Claude connection error, retrying in {wait}s")
                await asyncio.sleep(wait)
                continue

        logger.error(f"Claude failed after {MAX_RETRIES} attempts: {last_error}")
        raise ConnectionError(f"Claude API unavailable after {MAX_RETRIES} retries")

    def _parse_json(self, response: str) -> dict:
        """Robustly parse JSON from LLM response with multiple fallback strategies."""
        if not response or not response.strip():
            return {"error": "Empty response", "raw": ""}

        cleaned = response.strip()
        cleaned = re.sub(r'^```(?:json)?\s*\n?', '', cleaned, flags=re.MULTILINE)
        cleaned = re.sub(r'\n?```\s*$', '', cleaned, flags=re.MULTILINE)
        cleaned = cleaned.strip()

        try:
            return json.loads(cleaned)
        except json.JSONDecodeError:
            pass

        for start_char, end_char in [('{', '}'), ('[', ']')]:
            start_idx = cleaned.find(start_char)
            end_idx = cleaned.rfind(end_char)
            if start_idx != -1 and end_idx > start_idx:
                candidate = cleaned[start_idx:end_idx + 1]
                try:
                    return json.loads(candidate)
                except json.JSONDecodeError:
                    pass

        try:
            fixed = re.sub(r',\s*([}\]])', r'\1', cleaned)
            return json.loads(fixed)
        except json.JSONDecodeError:
            pass

        logger.warning(f"Failed to parse JSON response: {response[:300]}")
        return {"error": "Invalid JSON response", "raw": response[:500]}

    async def generate_json(self, prompt: str, system_prompt: str = "", **kwargs: Any) -> dict:
        """Generate JSON response using Claude with robust parsing."""
        json_system = f"{system_prompt}\n\nRespond with valid JSON only." if system_prompt else "Respond with valid JSON only."
        response = await self.generate(prompt, json_system, **kwargs)
        return self._parse_json(response)
