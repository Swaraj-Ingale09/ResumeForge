"""
PDF parser for ResumeForge.
"""

import io
import logging
from typing import Any

logger = logging.getLogger(__name__)


class PDFParser:
    """Parse PDF resume files."""

    def parse(self, file_content: io.BytesIO) -> dict[str, Any]:
        """Parse PDF file and extract structured data."""
        try:
            import PyPDF2
            reader = PyPDF2.PdfReader(file_content)
            raw_text = ""
            for page in reader.pages:
                text = page.extract_text()
                if text:
                    raw_text += text + "\n"
        except ImportError:
            logger.warning("PyPDF2 not installed, using pdfminer")
            return self._parse_with_pdfminer(file_content)

        return self._structure_text(raw_text)

    def _parse_with_pdfminer(self, file_content: io.BytesIO) -> dict[str, Any]:
        """Parse PDF using pdfminer."""
        try:
            from pdfminer.high_level import extract_text
            raw_text = extract_text(file_content)
            return self._structure_text(raw_text)
        except ImportError:
            raise ImportError("Either PyPDF2 or pdfminer.six must be installed")

    def _structure_text(self, raw_text: str) -> dict[str, Any]:
        """Structure raw text into resume sections."""
        lines = raw_text.strip().split("\n")
        lines = [line.strip() for line in lines if line.strip()]

        result = {
            "raw_text": raw_text,
            "contact": {},
            "sections": [],
        }

        contact_keywords = ["email", "phone", "tel", "mobile", "address", "linkedin", "github"]
        contact_lines = []
        non_contact_lines = []

        for line in lines[:10]:
            lower_line = line.lower()
            if any(keyword in lower_line for keyword in contact_keywords) or "@" in line:
                contact_lines.append(line)
            else:
                non_contact_lines.append(line)

        for line in contact_lines:
            if "@" in line and not result["contact"].get("email"):
                parts = line.split("@")
                if len(parts) >= 2:
                    result["contact"]["email"] = line.strip()
            elif any(c.isdigit() for c in line) and not result["contact"].get("phone"):
                result["contact"]["phone"] = line.strip()

        if non_contact_lines:
            result["contact"]["name"] = non_contact_lines[0]

        current_section = None
        section_content = []

        section_headers = [
            "experience", "work experience", "employment", "professional experience",
            "education", "academic", "skills", "technical skills", "competencies",
            "projects", "portfolio", "certifications", "licenses",
            "summary", "objective", "profile", "about",
            "awards", "honors", "achievements",
            "languages", "volunteer", "interests",
        ]

        for line in lines:
            lower_line = line.lower().strip()
            is_header = False

            for header in section_headers:
                if lower_line == header or lower_line.startswith(header + ":"):
                    if current_section and section_content:
                        result["sections"].append({
                            "title": current_section,
                            "content": section_content,
                        })
                    current_section = line.strip()
                    section_content = []
                    is_header = True
                    break

            if not is_header and current_section:
                section_content.append(line)

        if current_section and section_content:
            result["sections"].append({
                "title": current_section,
                "content": section_content,
            })

        return result
