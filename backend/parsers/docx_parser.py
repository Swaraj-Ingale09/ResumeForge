"""
DOCX parser for ResumeForge.
"""

import io
import logging
from typing import Any

logger = logging.getLogger(__name__)


class DOCXParser:
    """Parse DOCX resume files."""

    def parse(self, file_content: io.BytesIO) -> dict[str, Any]:
        """Parse DOCX file and extract structured data."""
        try:
            from docx import Document
            doc = Document(file_content)
        except ImportError:
            raise ImportError("python-docx package is required")

        raw_text = ""
        paragraphs = []

        for para in doc.paragraphs:
            text = para.text.strip()
            if text:
                raw_text += text + "\n"
                style = para.style.name if para.style else ""
                paragraphs.append({
                    "text": text,
                    "style": style,
                    "is_bold": any(run.bold for run in para.runs if run.bold),
                })

        return self._structure_paragraphs(paragraphs, raw_text)

    def _structure_paragraphs(self, paragraphs: list[dict], raw_text: str) -> dict[str, Any]:
        """Structure paragraphs into resume sections."""
        result = {
            "raw_text": raw_text,
            "contact": {},
            "sections": [],
        }

        section_headers = [
            "experience", "work experience", "employment", "professional experience",
            "education", "academic", "skills", "technical skills", "competencies",
            "projects", "portfolio", "certifications", "licenses",
            "summary", "objective", "profile", "about",
            "awards", "honors", "achievements",
            "languages", "volunteer", "interests",
        ]

        for i, para in enumerate(paragraphs[:5]):
            text = para["text"].lower()
            if "@" in text and not result["contact"].get("email"):
                result["contact"]["email"] = para["text"]
            elif any(c.isdigit() for c in text) and not result["contact"].get("phone"):
                if len(text) < 20:
                    result["contact"]["phone"] = para["text"]

        if paragraphs:
            result["contact"]["name"] = paragraphs[0]["text"]

        current_section = None
        section_content = []

        for para in paragraphs:
            text = para["text"].lower().strip()
            is_header = False

            for header in section_headers:
                if text == header or text.startswith(header + ":"):
                    if current_section and section_content:
                        result["sections"].append({
                            "title": current_section,
                            "content": section_content,
                        })
                    current_section = para["text"]
                    section_content = []
                    is_header = True
                    break

            if para["is_bold"] and not is_header:
                if current_section and section_content:
                    result["sections"].append({
                        "title": current_section,
                        "content": section_content,
                    })
                current_section = para["text"]
                section_content = []
            elif not is_header and current_section:
                section_content.append(para["text"])

        if current_section and section_content:
            result["sections"].append({
                "title": current_section,
                "content": section_content,
            })

        return result
