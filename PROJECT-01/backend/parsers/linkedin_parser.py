"""
LinkedIn parser for ResumeForge.
"""

import re
import logging
from typing import Any

import httpx

logger = logging.getLogger(__name__)


class LinkedInParser:
    """Parse LinkedIn profile data."""

    def __init__(self):
        self.timeout = 30.0

    def parse_profile(self, linkedin_url: str) -> dict[str, Any]:
        """Parse LinkedIn profile from URL."""
        username = self._extract_username(linkedin_url)
        if not username:
            raise ValueError("Invalid LinkedIn URL")

        return {
            "username": username,
            "url": linkedin_url,
            "sections": [],
            "raw_text": f"LinkedIn profile: {linkedin_url}",
        }

    def _extract_username(self, url: str) -> str | None:
        """Extract username from LinkedIn URL."""
        patterns = [
            r"linkedin\.com/in/([a-zA-Z0-9_-]+)",
            r"linkedin\.com/profile/([a-zA-Z0-9_-]+)",
        ]
        for pattern in patterns:
            match = re.search(pattern, url)
            if match:
                return match.group(1)
        return None

    def parse_profile_data(self, profile_data: dict) -> dict[str, Any]:
        """Parse LinkedIn profile data from API response."""
        result = {
            "raw_text": "",
            "contact": {},
            "sections": [],
        }

        if profile_data.get("firstName") or profile_data.get("lastName"):
            name = f"{profile_data.get('firstName', '')} {profile_data.get('lastName', '')}".strip()
            result["contact"]["name"] = name

        if profile_data.get("emailAddress"):
            result["contact"]["email"] = profile_data["emailAddress"]

        if profile_data.get("phoneNumbers"):
            phones = profile_data["phoneNumbers"]
            if phones and len(phones) > 0:
                result["contact"]["phone"] = phones[0].get("number", "")

        if profile_data.get("location"):
            result["contact"]["location"] = profile_data["location"]

        if profile_data.get("summary"):
            result["sections"].append({
                "title": "Summary",
                "content": [profile_data["summary"]],
            })

        positions = profile_data.get("positions", [])
        if positions:
            experience_items = []
            for pos in positions:
                exp = {
                    "title": pos.get("title", ""),
                    "company": pos.get("companyName", ""),
                    "description": pos.get("description", ""),
                }
                if pos.get("startDate"):
                    start = pos["startDate"]
                    exp["start_date"] = f"{start.get('month', '')}/{start.get('year', '')}"
                if pos.get("endDate"):
                    end = pos["endDate"]
                    exp["end_date"] = f"{end.get('month', '')}/{end.get('year', '')}"
                experience_items.append(exp)
            result["sections"].append({
                "title": "Experience",
                "content": experience_items,
            })

        education = profile_data.get("educations", [])
        if education:
            education_items = []
            for edu in education:
                edu_item = {
                    "school": edu.get("schoolName", ""),
                    "degree": edu.get("degree", ""),
                    "field": edu.get("fieldOfStudy", ""),
                    "description": edu.get("notes", ""),
                }
                if edu.get("startDate"):
                    edu_item["start_date"] = str(edu["startDate"].get("year", ""))
                if edu.get("endDate"):
                    edu_item["end_date"] = str(edu["endDate"].get("year", ""))
                education_items.append(edu_item)
            result["sections"].append({
                "title": "Education",
                "content": education_items,
            })

        skills = profile_data.get("skills", [])
        if skills:
            skill_names = [skill.get("skill", {}).get("name", "") for skill in skills]
            result["sections"].append({
                "title": "Skills",
                "content": skill_names,
            })

        raw_parts = []
        for section in result["sections"]:
            raw_parts.append(section["title"])
            if isinstance(section["content"], list):
                for item in section["content"]:
                    if isinstance(item, dict):
                        raw_parts.append(" ".join(str(v) for v in item.values()))
                    else:
                        raw_parts.append(str(item))
        result["raw_text"] = "\n".join(raw_parts)

        return result
