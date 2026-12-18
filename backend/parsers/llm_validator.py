"""
LLM-based resume parsing validation and enrichment.

Takes raw layout-extracted data and uses an LLM to:
1. Validate section classification
2. Extract structured fields (experience, education, skills, etc.)
3. Normalize inconsistent formatting
4. Fill in missing data where possible
"""

from __future__ import annotations

import json
import logging
from typing import Any, Dict, List, Optional

logger = logging.getLogger(__name__)


# ─── Prompt Templates ──────────────────────────────────────────────────────

PARSE_VALIDATION_SYSTEM = """You are an expert resume parser. Your job is to validate and enrich
resume data that was extracted from a PDF using layout analysis.

You will receive:
1. Raw text extracted from the PDF
2. Sections detected by layout analysis (with headers and content lines)
3. Contact information detected by heuristics

Your task:
1. Validate the detected sections — correct any misclassified headers
2. Extract structured data from each section into the proper format
3. Normalize dates to "YYYY-MM" or "YYYY-MM - YYYY-MM" format
4. Extract bullet points from experience/project descriptions
5. Return a complete, well-structured resume JSON

IMPORTANT RULES:
- Never fabricate information. Only include what's in the source text.
- If a section is ambiguous, keep it in the most likely category.
- Preserve original text as closely as possible.
- If contact info is incomplete, leave fields empty rather than guessing.
- For experience entries, extract: company, position, dates, location, highlights.
- For education entries, extract: institution, degree, field_of_study, dates, gpa.
- Skills should be extracted as a flat list of objects with name and category.
"""

PARSE_VALIDATION_PROMPT = """Validate and structure this resume data.

## Raw Text
{raw_text}

## Detected Sections
{sections_json}

## Detected Contact
{contact_json}

Return a JSON object with this exact structure:
{{
  "contact": {{
    "name": "Full Name",
    "email": "email@example.com",
    "phone": "+1 555 123 4567",
    "location": "City, State",
    "linkedin": "linkedin.com/in/username",
    "github": "github.com/username",
    "website": "example.com"
  }},
  "summary": "Professional summary text if present",
  "experience": [
    {{
      "company": "Company Name",
      "position": "Job Title",
      "location": "City, State",
      "start_date": "YYYY-MM",
      "end_date": "YYYY-MM or empty if current",
      "is_current": false,
      "highlights": ["Achievement 1 using STAR format", "Achievement 2"]
    }}
  ],
  "education": [
    {{
      "institution": "University Name",
      "degree": "Degree type",
      "field_of_study": "Major/Field",
      "start_date": "YYYY-MM",
      "end_date": "YYYY-MM",
      "gpa": "3.8 or empty",
      "highlights": ["Relevant coursework or achievements"]
    }}
  ],
  "skills": [
    {{
      "name": "Skill Name",
      "category": "Programming Languages|Frameworks|Tools|Soft Skills|Other"
    }}
  ],
  "projects": [
    {{
      "name": "Project Name",
      "description": "Brief description",
      "technologies": ["Tech1", "Tech2"],
      "highlights": ["Key achievement"],
      "url": "https://..."
    }}
  ],
  "certifications": [
    {{
      "name": "Certification Name",
      "issuer": "Issuing Organization",
      "date_obtained": "YYYY-MM",
      "credential_id": "ID if present"
    }}
  ],
  "languages": ["English", "Spanish"],
  "confidence_score": 0.95,
  "parsing_notes": "Any notes about ambiguous parsing decisions"
}}

Be thorough. Extract every piece of information present in the source text."""


# ─── LLM Validator ─────────────────────────────────────────────────────────

class LLMValidator:
    """Validates and enriches parsed resume data using an LLM."""

    def __init__(self):
        self._ai_service = None

    def _get_ai_service(self):
        """Lazy-load AIService to avoid circular imports."""
        if self._ai_service is None:
            from apps.ai_services.services import AIService
            self._ai_service = AIService()
        return self._ai_service

    def validate_and_enrich(
        self,
        raw_text: str,
        sections: List[dict],
        contact: dict,
    ) -> dict:
        """
        Validate and enrich parsed resume data using LLM.

        Args:
            raw_text: Full raw text from PDF
            sections: Layout-detected sections
            contact: Heuristic-extracted contact info

        Returns:
            Structured resume data dict
        """
        try:
            return self._call_llm(raw_text, sections, contact)
        except Exception as e:
            logger.error("LLM validation failed: %s", e)
            # Return fallback structure with heuristic data
            return self._fallback_structure(raw_text, sections, contact)

    def _call_llm(
        self,
        raw_text: str,
        sections: List[dict],
        contact: dict,
    ) -> dict:
        """Call LLM for validation and enrichment."""
        ai = self._get_ai_service()

        # Build prompt
        sections_json = json.dumps(sections[:20], indent=2, default=str)  # Limit sections
        contact_json = json.dumps(contact, indent=2, default=str)

        # Truncate raw text if too long (keep first 4000 chars for context)
        raw_text_display = raw_text[:4000]
        if len(raw_text) > 4000:
            raw_text_display += "\n... [truncated]"

        prompt = PARSE_VALIDATION_PROMPT.format(
            raw_text=raw_text_display,
            sections_json=sections_json,
            contact_json=contact_json,
        )

        import asyncio
        try:
            result = asyncio.run(
                ai._generate_json_safe(prompt, PARSE_VALIDATION_SYSTEM)
            )
        except RuntimeError:
            import concurrent.futures
            with concurrent.futures.ThreadPoolExecutor(max_workers=1) as pool:
                result = pool.submit(
                    asyncio.run,
                    ai._generate_json_safe(prompt, PARSE_VALIDATION_SYSTEM)
                ).result()

        # Validate the result structure
        if isinstance(result, dict) and "error" not in result:
            result["confidence_score"] = result.get("confidence_score", 0.8)
            return result

        # If LLM returned an error, fall back
        logger.warning("LLM returned error or invalid structure: %s", result)
        return self._fallback_structure(raw_text, sections, contact)

    def _fallback_structure(
        self,
        raw_text: str,
        sections: List[dict],
        contact: dict,
    ) -> dict:
        """
        Create structured resume data from heuristic extraction
        when LLM validation is unavailable.
        """
        result = {
            "contact": contact,
            "summary": "",
            "experience": [],
            "education": [],
            "skills": [],
            "projects": [],
            "certifications": [],
            "languages": [],
            "confidence_score": 0.6,
            "parsing_notes": "Fallback structure — LLM validation unavailable",
        }

        for section in sections:
            section_type = section.get("type", "other")
            content = section.get("content", [])
            title = section.get("title", "")

            if section_type == "summary":
                result["summary"] = " ".join(content)

            elif section_type == "experience":
                entries = _parse_experience_entries(content)
                result["experience"].extend(entries)

            elif section_type == "education":
                entries = _parse_education_entries(content)
                result["education"].extend(entries)

            elif section_type == "skills":
                skills = _parse_skill_entries(content)
                result["skills"].extend(skills)

            elif section_type == "projects":
                entries = _parse_project_entries(content)
                result["projects"].extend(entries)

            elif section_type == "certifications":
                entries = _parse_certification_entries(content)
                result["certifications"].extend(entries)

        return result


# ─── Heuristic Sub-Parsers ────────────────────────────────────────────────

def _parse_experience_entries(content_lines: List[str]) -> List[dict]:
    """Parse experience section content into structured entries."""
    import re
    entries = []
    current_entry = None

    date_re = re.compile(
        r'(\w+\s+\d{4})\s*[-–—]\s*(\w+\s+\d{4}|present|current)',
        re.I
    )
    date_re2 = re.compile(
        r'(\d{4}[-/]\d{2})\s*[-–—]\s*(\d{4}[-/]\d{2}|present|current)',
        re.I
    )

    for line in content_lines:
        line = line.strip()
        if not line:
            continue

        # Check if this line contains dates (likely a job header)
        has_date = date_re.search(line) or date_re2.search(line)

        if has_date:
            if current_entry:
                entries.append(current_entry)

            # Parse the header line
            dates = date_re.search(line) or date_re2.search(line)
            start_date = _normalize_date(dates.group(1)) if dates else ""
            end_date_raw = dates.group(2) if dates else ""
            is_current = end_date_raw.lower() in ("present", "current")
            end_date = "" if is_current else _normalize_date(end_date_raw)

            # Try to split "Position at Company" or "Company - Position"
            text_without_dates = date_re.sub("", line).strip() if date_re else line
            text_without_dates = date_re2.sub("", text_without_dates).strip()

            parts = re.split(r'\s*[|–—-]\s*', text_without_dates, maxsplit=1)
            position = parts[0].strip() if parts else ""
            company = parts[1].strip() if len(parts) > 1 else ""

            current_entry = {
                "company": company,
                "position": position,
                "location": "",
                "start_date": start_date,
                "end_date": end_date,
                "is_current": is_current,
                "highlights": [],
            }
        elif current_entry:
            # It's a bullet point or description
            clean = line.lstrip("•·*→-–—").strip()
            if clean:
                current_entry["highlights"].append(clean)
        else:
            # Content before any date line — might be a header continuation
            if current_entry is None:
                current_entry = {
                    "company": "",
                    "position": line,
                    "location": "",
                    "start_date": "",
                    "end_date": "",
                    "is_current": False,
                    "highlights": [],
                }

    if current_entry:
        entries.append(current_entry)

    return entries


def _parse_education_entries(content_lines: List[str]) -> List[dict]:
    """Parse education section content into structured entries."""
    import re
    entries = []
    current_entry = None

    date_re = re.compile(r'(\d{4})\s*[-–—]\s*(\d{4}|present|current)', re.I)

    for line in content_lines:
        line = line.strip()
        if not line:
            continue

        has_date = date_re.search(line)

        if has_date:
            if current_entry:
                entries.append(current_entry)

            dates = date_re.search(line)
            start_date = f"{dates.group(1)}-01" if dates else ""
            end_date = f"{dates.group(2)}-01" if dates and dates.group(2).isdigit() else ""

            text_without_dates = date_re.sub("", line).strip()

            # Try to split degree and institution
            parts = re.split(r'\s*[|,–—]\s*', text_without_dates, maxsplit=1)
            degree_part = parts[0].strip()
            institution = parts[1].strip() if len(parts) > 1 else ""

            # Further split "BS in Computer Science" or "Bachelor of Science"
            field_of_study = ""
            degree = degree_part
            in_match = re.search(r'\s+in\s+(.+)', degree_part, re.I)
            if in_match:
                degree = degree_part[:in_match.start()].strip()
                field_of_study = in_match.group(1).strip()

            current_entry = {
                "institution": institution,
                "degree": degree,
                "field_of_study": field_of_study,
                "start_date": start_date,
                "end_date": end_date,
                "gpa": "",
                "highlights": [],
            }
        elif current_entry:
            clean = line.lstrip("•·*→-–—").strip()
            if clean:
                # Check for GPA
                gpa_match = re.search(r'gpa[:\s]*([\d.]+)', clean, re.I)
                if gpa_match:
                    current_entry["gpa"] = gpa_match.group(1)
                else:
                    current_entry["highlights"].append(clean)

    if current_entry:
        entries.append(current_entry)

    return entries


def _parse_skill_entries(content_lines: List[str]) -> List[dict]:
    """Parse skill section content into structured entries."""
    skills = []
    seen = set()

    for line in content_lines:
        line = line.strip()
        if not line:
            continue

        # Remove bullet points
        clean = line.lstrip("•·*→-–—").strip()

        # Split by common separators
        import re
        parts = re.split(r'[|,;/]', clean)
        for part in parts:
            skill_name = part.strip()
            if skill_name and skill_name.lower() not in seen:
                seen.add(skill_name.lower())
                skills.append({
                    "name": skill_name,
                    "category": "Other",
                })

    return skills


def _parse_project_entries(content_lines: List[str]) -> List[dict]:
    """Parse project section content into structured entries."""
    entries = []
    current_entry = None

    for line in content_lines:
        line = line.strip()
        if not line:
            continue

        # Heuristic: project names are often bold/short lines
        if current_entry is None or (len(line) < 60 and not line.startswith("•")):
            if current_entry:
                entries.append(current_entry)
            current_entry = {
                "name": line.lstrip("•·*→-–—").strip(),
                "description": "",
                "technologies": [],
                "highlights": [],
                "url": "",
            }
        else:
            clean = line.lstrip("•·*→-–—").strip()
            if clean:
                current_entry["highlights"].append(clean)

    if current_entry:
        entries.append(current_entry)

    return entries


def _parse_certification_entries(content_lines: List[str]) -> List[dict]:
    """Parse certification section content into structured entries."""
    entries = []

    for line in content_lines:
        line = line.strip()
        if not line:
            continue

        clean = line.lstrip("•·*→-–—").strip()
        if clean:
            entries.append({
                "name": clean,
                "issuer": "",
                "date_obtained": "",
                "credential_id": "",
            })

    return entries


def _normalize_date(date_str: str) -> str:
    """Normalize date string to YYYY-MM format."""
    import re

    if not date_str:
        return ""

    date_str = date_str.strip().lower()

    if date_str in ("present", "current"):
        return ""

    # "January 2020" or "Jan 2020"
    month_year = re.match(r'([a-z]+)\s+(\d{4})', date_str)
    if month_year:
        from datetime import datetime
        try:
            dt = datetime.strptime(f"{month_year.group(1)} 1 {month_year.group(2)}", "%B %d %Y")
            return dt.strftime("%Y-%m")
        except ValueError:
            try:
                dt = datetime.strptime(f"{month_year.group(1)} 1 {month_year.group(2)}", "%b %d %Y")
                return dt.strftime("%Y-%m")
            except ValueError:
                return f"{month_year.group(2)}-01"

    # "2020-01" or "2020/01"
    ym_match = re.match(r'(\d{4})[-/](\d{1,2})', date_str)
    if ym_match:
        return f"{ym_match.group(1)}-{ym_match.group(2).zfill(2)}"

    # Just year "2020"
    year_match = re.match(r'(\d{4})', date_str)
    if year_match:
        return f"{year_match.group(1)}-01"

    return date_str
