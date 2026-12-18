"""
GitHub parser for ResumeForge.
"""

import re
import logging
from typing import Any

import httpx

logger = logging.getLogger(__name__)


class GitHubParser:
    """Parse GitHub profile data."""

    API_BASE = "https://api.github.com"

    def __init__(self, access_token: str = ""):
        self.access_token = access_token
        self.timeout = 30.0
        self.headers = {"Accept": "application/vnd.github.v3+json"}
        if access_token:
            self.headers["Authorization"] = f"Bearer {access_token}"

    def parse_profile(self, github_url: str) -> dict[str, Any]:
        """Parse GitHub profile from URL."""
        username = self._extract_username(github_url)
        if not username:
            raise ValueError("Invalid GitHub URL")

        try:
            with httpx.Client(timeout=self.timeout) as client:
                user_response = client.get(
                    f"{self.API_BASE}/users/{username}",
                    headers=self.headers,
                )
                user_response.raise_for_status()
                user_data = user_response.json()

                repos_response = client.get(
                    f"{self.API_BASE}/users/{username}/repos",
                    headers=self.headers,
                    params={"per_page": 100, "sort": "updated"},
                )
                repos_response.raise_for_status()
                repos = repos_response.json()

            return self._structure_profile(user_data, repos)

        except httpx.HTTPStatusError as e:
            logger.error(f"GitHub API error: {e.response.status_code}")
            raise ValueError(f"GitHub API error: {e.response.status_code}") from e
        except httpx.RequestError as e:
            logger.error(f"GitHub connection error: {e}")
            raise ConnectionError("Cannot connect to GitHub API") from e

    def _extract_username(self, url: str) -> str | None:
        """Extract username from GitHub URL."""
        patterns = [
            r"github\.com/([a-zA-Z0-9_-]+)$",
            r"github\.com/([a-zA-Z0-9_-]+)/",
        ]
        for pattern in patterns:
            match = re.search(pattern, url)
            if match:
                return match.group(1)
        return None

    def _structure_profile(self, user_data: dict, repos: list[dict]) -> dict[str, Any]:
        """Structure GitHub profile data."""
        result = {
            "raw_text": "",
            "contact": {},
            "sections": [],
        }

        if user_data.get("name"):
            result["contact"]["name"] = user_data["name"]
        if user_data.get("email"):
            result["contact"]["email"] = user_data["email"]
        if user_data.get("blog"):
            result["contact"]["website"] = user_data["blog"]
        if user_data.get("location"):
            result["contact"]["location"] = user_data["location"]
        if user_data.get("bio"):
            result["sections"].append({
                "title": "Bio",
                "content": [user_data["bio"]],
            })

        if user_data.get("company"):
            result["contact"]["company"] = user_data["company"]

        public_repos = [r for r in repos if not r.get("fork")]
        if public_repos:
            repo_items = []
            for repo in public_repos[:10]:
                repo_items.append({
                    "name": repo.get("name", ""),
                    "description": repo.get("description", ""),
                    "url": repo.get("html_url", ""),
                    "language": repo.get("language", ""),
                    "stars": repo.get("stargazers_count", 0),
                    "forks": repo.get("forks_count", 0),
                    "topics": repo.get("topics", []),
                })
            result["sections"].append({
                "title": "Projects",
                "content": repo_items,
            })

        languages = set()
        for repo in repos:
            if repo.get("language"):
                languages.add(repo["language"])
        if languages:
            result["sections"].append({
                "title": "Languages",
                "content": list(languages),
            })

        raw_parts = []
        raw_parts.append(f"GitHub: {user_data.get('login', '')}")
        if user_data.get("name"):
            raw_parts.append(user_data["name"])
        if user_data.get("bio"):
            raw_parts.append(user_data["bio"])
        for section in result["sections"]:
            raw_parts.append(section["title"])
            if isinstance(section["content"], list):
                for item in section["content"]:
                    if isinstance(item, dict):
                        raw_parts.append(str(item.get("name", "")))
                        raw_parts.append(str(item.get("description", "")))
                    else:
                        raw_parts.append(str(item))
        result["raw_text"] = "\n".join(raw_parts)

        return result
