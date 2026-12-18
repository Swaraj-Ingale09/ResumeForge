"""
OpenAI provider for ResumeForge.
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


class OpenAIProvider:
    """OpenAI API provider."""

    def __init__(self, api_key: str, model: str = "gpt-4"):
        self.api_key = api_key
        self.model = model
        self.base_url = "https://api.openai.com/v1"
        self.timeout = 60.0

    async def generate(self, prompt: str, system_prompt: str = "", **kwargs: Any) -> str:
        """Generate text using OpenAI with retry."""
        messages = []
        if system_prompt:
            messages.append({"role": "system", "content": system_prompt})
        messages.append({"role": "user", "content": prompt})

        payload = {
            "model": self.model,
            "messages": messages,
            "temperature": kwargs.get("temperature", 0.7),
            "max_tokens": kwargs.get("max_tokens", 2048),
            "top_p": kwargs.get("top_p", 0.9),
        }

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
                        logger.warning(f"OpenAI rate limit, retrying in {wait}s")
                        await asyncio.sleep(wait)
                        continue
                    if response.status_code >= 500:
                        wait = RETRY_BACKOFF * (2 ** attempt)
                        logger.warning(f"OpenAI server error {response.status_code}, retrying in {wait}s")
                        await asyncio.sleep(wait)
                        continue
                    response.raise_for_status()
                    data = response.json()
                    return data["choices"][0]["message"]["content"]
            except httpx.TimeoutException as e:
                last_error = e
                wait = RETRY_BACKOFF * (2 ** attempt)
                logger.warning(f"OpenAI timeout, retrying in {wait}s")
                await asyncio.sleep(wait)
                continue
            except httpx.HTTPStatusError as e:
                if e.response.status_code in (400, 401, 403, 404):
                    raise ValueError(f"OpenAI API error: {e.response.status_code}") from e
                last_error = e
                wait = RETRY_BACKOFF * (2 ** attempt)
                logger.warning(f"OpenAI HTTP error {e.response.status_code}, retrying in {wait}s")
                await asyncio.sleep(wait)
                continue
            except httpx.RequestError as e:
                last_error = e
                wait = RETRY_BACKOFF * (2 ** attempt)
                logger.warning(f"OpenAI connection error, retrying in {wait}s")
                await asyncio.sleep(wait)
                continue

        logger.error(f"OpenAI failed after {MAX_RETRIES} attempts: {last_error}")
        raise ConnectionError(f"OpenAI API unavailable after {MAX_RETRIES} retries")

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
        """Generate JSON response using OpenAI with robust parsing."""
        json_system = f"{system_prompt}\n\nRespond with valid JSON only." if system_prompt else "Respond with valid JSON only."
        response = await self.generate(prompt, json_system, **kwargs)
        return self._parse_json(response)
