"""
Layout-aware PDF resume parser with LLM validation.

Pipeline:
1. Extract spatial layout using pdfminer (font sizes, positions, bold/italic)
2. Detect sections using layout heuristics (not just regex)
3. Extract contact info using position + content heuristics
4. Validate and enrich with LLM (optional, can be disabled)
5. Return structured resume data matching the frontend schema

Falls back gracefully:
- If pdfminer unavailable → PyPDF2 text-only extraction
- If LLM unavailable → heuristic-only parsing with lower confidence
"""

from __future__ import annotations

import io
import logging
from typing import Any, Dict, Optional

logger = logging.getLogger(__name__)


class PDFParser:
    """
    Layout-aware PDF resume parser.

    Args:
        use_llm: Whether to use LLM for validation/enrichment (default: True)
        confidence_threshold: Minimum confidence for heuristic-only parsing (default: 0.6)
    """

    def __init__(self, use_llm: bool = True, confidence_threshold: float = 0.6):
        self.use_llm = use_llm
        self.confidence_threshold = confidence_threshold

    def parse(self, file_content: io.BytesIO) -> Dict[str, Any]:
        """
        Parse PDF file and extract structured resume data.

        Returns dict with:
        - raw_text: Full extracted text
        - contact: Contact information dict
        - sections: List of detected sections
        - personal_info: Structured personal info (if LLM available)
        - summary: Professional summary text
        - experience: List of experience entries
        - education: List of education entries
        - skills: List of skill objects
        - projects: List of project objects
        - certifications: List of certification objects
        - confidence_score: Parsing confidence (0-1)
        - parsing_method: "layout+llm", "layout_only", or "text_only"
        """
        from parsers.layout_extractor import (
            extract_layout,
            detect_sections,
            extract_contact_from_blocks,
        )

        # Step 1: Extract layout
        try:
            layout = extract_layout(file_content)
        except Exception as e:
            logger.error("Layout extraction failed: %s", e)
            return self._fallback_parse(file_content)

        # Step 2: Detect sections from layout
        sections = detect_sections(layout)

        # Step 3: Extract contact info
        contact = extract_contact_from_blocks(layout.all_blocks)

        # Step 4: Try LLM validation if enabled
        if self.use_llm:
            try:
                from parsers.llm_validator import LLMValidator
                validator = LLMValidator()
                result = validator.validate_and_enrich(
                    raw_text=layout.raw_text,
                    sections=sections,
                    contact=contact,
                )
                result["raw_text"] = layout.raw_text
                result["sections"] = sections  # Keep original sections for reference
                result["parsing_method"] = "layout+llm"
                return result
            except Exception as e:
                logger.warning("LLM validation failed, using layout-only: %s", e)

        # Step 5: Fallback to heuristic-only
        return self._heuristic_structure(layout.raw_text, sections, contact)

    def _heuristic_structure(
        self,
        raw_text: str,
        sections: list,
        contact: dict,
    ) -> Dict[str, Any]:
        """
        Build structured resume data from layout analysis only.
        Uses the same sub-parsers as the LLM validator fallback.
        """
        from parsers.llm_validator import (
            _parse_experience_entries,
            _parse_education_entries,
            _parse_skill_entries,
            _parse_project_entries,
            _parse_certification_entries,
        )

        result = {
            "raw_text": raw_text,
            "contact": contact,
            "sections": sections,
            "summary": "",
            "experience": [],
            "education": [],
            "skills": [],
            "projects": [],
            "certifications": [],
            "languages": [],
            "confidence_score": 0.7,
            "parsing_method": "layout_only",
        }

        for section in sections:
            section_type = section.get("type", "other")
            content = section.get("content", [])

            if section_type == "summary":
                result["summary"] = " ".join(content)
            elif section_type == "experience":
                result["experience"].extend(_parse_experience_entries(content))
            elif section_type == "education":
                result["education"].extend(_parse_education_entries(content))
            elif section_type == "skills":
                result["skills"].extend(_parse_skill_entries(content))
            elif section_type == "projects":
                result["projects"].extend(_parse_project_entries(content))
            elif section_type == "certifications":
                result["certifications"].extend(_parse_certification_entries(content))

        return result

    def _fallback_parse(self, file_content: io.BytesIO) -> Dict[str, Any]:
        """
        Last-resort fallback: extract raw text and apply regex-based parsing.
        Used when both pdfminer and layout extraction fail.
        """
        raw_text = ""
        try:
            import PyPDF2
            reader = PyPDF2.PdfReader(file_content)
            for page in reader.pages:
                text = page.extract_text()
                if text:
                    raw_text += text + "\n"
        except Exception:
            try:
                from pdfminer.high_level import extract_text
                raw_text = extract_text(file_content)
            except Exception as e:
                logger.error("All PDF extraction methods failed: %s", e)
                return {
                    "raw_text": "",
                    "contact": {},
                    "sections": [],
                    "summary": "",
                    "experience": [],
                    "education": [],
                    "skills": [],
                    "projects": [],
                    "certifications": [],
                    "languages": [],
                    "confidence_score": 0.0,
                    "parsing_method": "failed",
                    "error": str(e),
                }

        # Apply basic regex-based structure
        from parsers.llm_validator import (
            _parse_experience_entries,
            _parse_education_entries,
            _parse_skill_entries,
        )

        # Simple section splitting by known headers
        sections = self._regex_split_sections(raw_text)

        # Extract contact via regex
        import re
        contact = {}
        email_match = re.search(r'[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}', raw_text)
        if email_match:
            contact["email"] = email_match.group(0)
        phone_match = re.search(r'(?:\+?\d{1,3}[-.\s]?)?\(?\d{2,4}\)?[-.\s]?\d{3,4}[-.\s]?\d{3,4}', raw_text)
        if phone_match:
            contact["phone"] = phone_match.group(0)

        # First line is often the name
        lines = [l.strip() for l in raw_text.split("\n") if l.strip()]
        if lines:
            contact["name"] = lines[0]

        result = {
            "raw_text": raw_text,
            "contact": contact,
            "sections": sections,
            "summary": "",
            "experience": [],
            "education": [],
            "skills": [],
            "projects": [],
            "certifications": [],
            "languages": [],
            "confidence_score": 0.4,
            "parsing_method": "text_only",
        }

        for section in sections:
            stype = section.get("type", "other")
            content = section.get("content", [])
            if stype == "summary":
                result["summary"] = " ".join(content)
            elif stype == "experience":
                result["experience"].extend(_parse_experience_entries(content))
            elif stype == "education":
                result["education"].extend(_parse_education_entries(content))
            elif stype == "skills":
                result["skills"].extend(_parse_skill_entries(content))

        return result

    def _regex_split_sections(self, raw_text: str) -> list:
        """Simple regex-based section splitting for fallback."""
        import re

        section_headers = [
            "summary", "professional summary", "objective", "profile",
            "experience", "work experience", "employment", "professional experience",
            "education", "academic", "skills", "technical skills",
            "projects", "portfolio", "certifications", "licenses",
            "achievements", "awards", "languages", "volunteer",
        ]

        sections = []
        lines = raw_text.split("\n")
        current_header = None
        current_content = []

        for line in lines:
            stripped = line.strip()
            if not stripped:
                continue

            lower = stripped.lower()
            is_header = False
            for header in section_headers:
                if lower == header or lower.startswith(header + ":"):
                    if current_header and current_content:
                        sections.append({
                            "title": current_header,
                            "content": current_content,
                            "type": self._classify_header(current_header),
                        })
                    current_header = stripped
                    current_content = []
                    is_header = True
                    break

            if not is_header and current_header:
                current_content.append(stripped)

        if current_header and current_content:
            sections.append({
                "title": current_header,
                "content": current_content,
                "type": self._classify_header(current_header),
            })

        return sections

    def _classify_header(self, title: str) -> str:
        """Map header text to section type."""
        title_lower = title.lower()
        mapping = {
            "summary": "summary", "professional summary": "summary",
            "objective": "summary", "profile": "summary",
            "experience": "experience", "work experience": "experience",
            "employment": "experience", "professional experience": "experience",
            "education": "education", "academic": "education",
            "skills": "skills", "technical skills": "skills",
            "projects": "projects", "portfolio": "projects",
            "certifications": "certifications", "licenses": "certifications",
        }
        for key, val in mapping.items():
            if key in title_lower:
                return val
        return "other"
