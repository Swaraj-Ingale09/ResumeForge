"""
Optimized PDF Renderer using ReportLab.

Features:
  - Template-based rendering
  - Font preloading and caching
  - Incremental rendering
  - Memory-efficient streaming
  - Thread-safe font registration
"""

from __future__ import annotations

import io
import logging
import threading
from dataclasses import dataclass, field
from typing import Any, Dict, List, Optional, Tuple

logger = logging.getLogger(__name__)


# ─── Font Cache ────────────────────────────────────────────────────────────

class FontCache:
    """
    Thread-safe font registration and caching.

    Prevents duplicate font registration and caches font metadata.
    """

    _instance = None
    _lock = threading.Lock()
    _registered_fonts: Dict[str, bool] = {}

    def __new__(cls):
        if cls._instance is None:
            with cls._lock:
                if cls._instance is None:
                    cls._instance = super().__new__(cls)
        return cls._instance

    def register_font(
        self,
        font_name: str,
        font_path: Optional[str] = None,
        font_url: Optional[str] = None,
    ) -> bool:
        """Register a font if not already registered."""
        with self._lock:
            if font_name in self._registered_fonts:
                return True

            try:
                from reportlab.pdfbase import pdfmetrics
                from reportlab.pdfbase.ttfonts import TTFont

                if font_path:
                    pdfmetrics.registerFont(TTFont(font_name, font_path))
                    self._registered_fonts[font_name] = True
                    logger.debug(f"Registered font {font_name} from {font_path}")
                    return True
                elif font_url:
                    # For URL-based fonts, we'd need to download first
                    # For now, fall back to built-in fonts
                    logger.warning(
                        f"URL-based font registration not supported for {font_name}, "
                        "using built-in font"
                    )
                    return False
                else:
                    # Use built-in Helvetica family
                    self._registered_fonts[font_name] = True
                    return True

            except Exception as e:
                logger.error(f"Failed to register font {font_name}: {e}")
                return False

    def is_registered(self, font_name: str) -> bool:
        """Check if a font is registered."""
        with self._lock:
            return font_name in self._registered_fonts

    def clear(self) -> int:
        """Clear registered fonts cache."""
        with self._lock:
            count = len(self._registered_fonts)
            self._registered_fonts.clear()
            return count


# ─── Template Definitions ──────────────────────────────────────────────────

@dataclass
class TemplateConfig:
    """Configuration for a PDF template."""
    name: str
    page_size: Tuple[int, int] = (612, 792)  # Letter
    margins: Dict[str, int] = field(default_factory=lambda: {
        "top": 40,
        "bottom": 40,
        "left": 50,
        "right": 50,
    })
    fonts: Dict[str, str] = field(default_factory=lambda: {
        "heading": "Helvetica-Bold",
        "body": "Helvetica",
        "accent": "Helvetica-Bold",
    })
    colors: Dict[str, str] = field(default_factory=lambda: {
        "primary": "#000000",
        "secondary": "#444444",
        "text": "#333333",
        "muted": "#888888",
        "border": "#CCCCCC",
    })
    spacing: Dict[str, int] = field(default_factory=lambda: {
        "section_gap": 15,
        "item_gap": 10,
        "line_gap": 4,
        "bullet_indent": 12,
    })


# Pre-defined templates
TEMPLATES = {
    "default": TemplateConfig(name="default"),
    "modern": TemplateConfig(
        name="modern",
        colors={
            "primary": "#2563EB",
            "secondary": "#1E40AF",
            "text": "#1F2937",
            "muted": "#6B7280",
            "border": "#E5E7EB",
        },
    ),
    "minimal": TemplateConfig(
        name="minimal",
        margins={"top": 30, "bottom": 30, "left": 40, "right": 40},
        spacing={
            "section_gap": 12,
            "item_gap": 8,
            "line_gap": 3,
            "bullet_indent": 10,
        },
    ),
    "professional": TemplateConfig(
        name="professional",
        colors={
            "primary": "#064E3B",
            "secondary": "#047857",
            "text": "#111827",
            "muted": "#6B7280",
            "border": "#D1D5DB",
        },
    ),
}


# ─── Color Utilities ───────────────────────────────────────────────────────

def hex_to_rgb(hex_color: str) -> Tuple[int, int, int]:
    """Convert hex color to RGB tuple."""
    hex_color = hex_color.lstrip("#")
    return tuple(int(hex_color[i:i+2], 16) for i in (0, 2, 4))


def hex_to_reportlab(hex_color: str):
    """Convert hex color to ReportLab Color object."""
    from reportlab.lib.colors import Color
    r, g, b = hex_to_rgb(hex_color)
    return Color(r / 255, g / 255, b / 255)


# ─── PDF Renderer ──────────────────────────────────────────────────────────

class PDFRenderer:
    """
    Optimized PDF renderer using ReportLab.

    Features:
      - Template-based rendering
      - Font caching
      - Memory-efficient streaming
      - Thread-safe rendering
    """

    def __init__(self, template: Optional[TemplateConfig] = None):
        self._template = template or TEMPLATES["default"]
        self._font_cache = FontCache()
        self._lock = threading.Lock()

        # Pre-register fonts
        self._font_cache.register_font(self._template.fonts["heading"])
        self._font_cache.register_font(self._template.fonts["body"])
        self._font_cache.register_font(self._template.fonts["accent"])

    def render(
        self,
        resume_data: Dict[str, Any],
        output: Optional[io.BytesIO] = None,
    ) -> io.BytesIO:
        """
        Render a resume to PDF.

        Args:
            resume_data: Resume data dictionary
            output: Optional output buffer (creates new if None)

        Returns:
            BytesIO containing the PDF
        """
        if output is None:
            output = io.BytesIO()

        with self._lock:
            from reportlab.lib.pagesizes import letter
            from reportlab.pdfgen import canvas

            c = canvas.Canvas(output, pagesize=self._template.page_size)
            width, height = self._template.page_size

            # Apply margins
            left_margin = self._template.margins["left"]
            right_margin = self._template.margins["right"]
            top_margin = self._template.margins["top"]
            bottom_margin = self._template.margins["bottom"]

            usable_width = width - left_margin - right_margin
            y_position = height - top_margin

            # Render sections
            y_position = self._render_header(c, resume_data, left_margin, y_position, usable_width)
            y_position -= self._template.spacing["section_gap"]

            # Summary
            summary = resume_data.get("summary", "")
            if summary:
                y_position = self._render_section(
                    c, "Professional Summary", summary,
                    left_margin, y_position, usable_width,
                    is_text_block=True,
                )
                y_position -= self._template.spacing["section_gap"]

            # Experience
            experience = resume_data.get("experience", [])
            if experience:
                y_position = self._render_experience_section(
                    c, experience,
                    left_margin, y_position, usable_width,
                )
                y_position -= self._template.spacing["section_gap"]

            # Education
            education = resume_data.get("education", [])
            if education:
                y_position = self._render_education_section(
                    c, education,
                    left_margin, y_position, usable_width,
                )
                y_position -= self._template.spacing["section_gap"]

            # Skills
            skills = resume_data.get("skills", [])
            if skills:
                y_position = self._render_skills_section(
                    c, skills,
                    left_margin, y_position, usable_width,
                )
                y_position -= self._template.spacing["section_gap"]

            # Projects
            projects = resume_data.get("projects", [])
            if projects:
                y_position = self._render_projects_section(
                    c, projects,
                    left_margin, y_position, usable_width,
                )
                y_position -= self._template.spacing["section_gap"]

            # Certifications
            certifications = resume_data.get("certifications", [])
            if certifications:
                y_position = self._render_certifications_section(
                    c, certifications,
                    left_margin, y_position, usable_width,
                )

            c.save()
            output.seek(0)
            return output

    def _render_header(
        self,
        c,
        resume_data: Dict[str, Any],
        left_margin: int,
        y_position: int,
        usable_width: int,
    ) -> int:
        """Render the resume header."""
        from reportlab.lib.colors import Color

        # Get name
        personal_info = resume_data.get("personal_info", {})
        name = resume_data.get("name", "")
        if not name:
            first = personal_info.get("first_name", "")
            last = personal_info.get("last_name", "")
            name = f"{first} {last}".strip()

        if name:
            c.setFont(self._template.fonts["heading"], 24)
            c.setFillColor(hex_to_reportlab(self._template.colors["primary"]))
            c.drawString(left_margin, y_position, name)
            y_position -= 30

        # Title
        title = personal_info.get("professional_title", "")
        if title:
            c.setFont(self._template.fonts["body"], 12)
            c.setFillColor(hex_to_reportlab(self._template.colors["muted"]))
            c.drawString(left_margin, y_position, title)
            y_position -= 20

        # Contact info
        contact_parts = []
        if personal_info.get("email"):
            contact_parts.append(personal_info["email"])
        if personal_info.get("phone"):
            contact_parts.append(personal_info["phone"])
        if personal_info.get("location"):
            contact_parts.append(personal_info["location"])

        if contact_parts:
            c.setFont(self._template.fonts["body"], 10)
            c.setFillColor(hex_to_reportlab(self._template.colors["secondary"]))
            contact_line = " | ".join(contact_parts)
            c.drawString(left_margin, y_position, contact_line)
            y_position -= 15

        # Links
        link_parts = []
        if personal_info.get("linkedin_url"):
            link_parts.append(personal_info["linkedin_url"])
        if personal_info.get("github_url"):
            link_parts.append(personal_info["github_url"])
        if personal_info.get("portfolio_url"):
            link_parts.append(personal_info["portfolio_url"])

        if link_parts:
            c.setFont(self._template.fonts["body"], 9)
            c.setFillColor(hex_to_reportlab(self._template.colors["muted"]))
            link_line = " | ".join(link_parts)
            c.drawString(left_margin, y_position, link_line)
            y_position -= 15

        # Divider line
        y_position -= 5
        c.setStrokeColor(hex_to_reportlab(self._template.colors["border"]))
        c.setLineWidth(1)
        c.line(left_margin, y_position, left_margin + usable_width, y_position)
        y_position -= 10

        return y_position

    def _render_section(
        self,
        c,
        title: str,
        content: str,
        left_margin: int,
        y_position: int,
        usable_width: int,
        is_text_block: bool = False,
    ) -> int:
        """Render a section with title and content."""
        # Section title
        c.setFont(self._template.fonts["accent"], 11)
        c.setFillColor(hex_to_reportlab(self._template.colors["primary"]))
        c.drawString(left_margin, y_position, title.upper())
        y_position -= 5

        # Underline
        c.setStrokeColor(hex_to_reportlab(self._template.colors["primary"]))
        c.setLineWidth(0.5)
        c.line(left_margin, y_position, left_margin + usable_width, y_position)
        y_position -= self._template.spacing["line_gap"] + 5

        if is_text_block:
            # Render text block with word wrap
            c.setFont(self._template.fonts["body"], 10)
            c.setFillColor(hex_to_reportlab(self._template.colors["text"]))

            # Simple word wrap
            words = content.split()
            line = ""
            for word in words:
                test_line = f"{line} {word}".strip()
                if c.stringWidth(test_line, self._template.fonts["body"], 10) < usable_width:
                    line = test_line
                else:
                    if line:
                        c.drawString(left_margin, y_position, line)
                        y_position -= 14
                    line = word

            if line:
                c.drawString(left_margin, y_position, line)
                y_position -= 14

        return y_position

    def _render_experience_section(
        self,
        c,
        experience: List[Dict[str, Any]],
        left_margin: int,
        y_position: int,
        usable_width: int,
    ) -> int:
        """Render experience section."""
        # Section title
        c.setFont(self._template.fonts["accent"], 11)
        c.setFillColor(hex_to_reportlab(self._template.colors["primary"]))
        c.drawString(left_margin, y_position, "EXPERIENCE")
        y_position -= 5

        # Underline
        c.setStrokeColor(hex_to_reportlab(self._template.colors["primary"]))
        c.setLineWidth(0.5)
        c.line(left_margin, y_position, left_margin + usable_width, y_position)
        y_position -= self._template.spacing["line_gap"] + 5

        for exp in experience:
            # Check for page break
            if y_position < 100:
                c.showPage()
                y_position = self._template.page_size[1] - self._template.margins["top"]

            # Position and company
            c.setFont(self._template.fonts["heading"], 11)
            c.setFillColor(hex_to_reportlab(self._template.colors["text"]))
            position = exp.get("position", "")
            company = exp.get("company", "")
            c.drawString(left_margin, y_position, position)

            if company:
                c.setFont(self._template.fonts["body"], 10)
                c.setFillColor(hex_to_reportlab(self._template.colors["secondary"]))
                c.drawString(left_margin + c.stringWidth(position, self._template.fonts["heading"], 11) + 10, y_position, f"— {company}")

            y_position -= 15

            # Date
            start_date = exp.get("start_date", "")
            end_date = exp.get("end_date", "")
            is_current = exp.get("is_current", False)
            date_str = f"{start_date} - {'Present' if is_current else end_date}"

            if date_str.strip(" -"):
                c.setFont(self._template.fonts["body"], 9)
                c.setFillColor(hex_to_reportlab(self._template.colors["muted"]))
                c.drawRightString(left_margin + usable_width, y_position + 15, date_str)

            # Location
            location = exp.get("location", "")
            if location:
                c.setFont(self._template.fonts["body"], 9)
                c.setFillColor(hex_to_reportlab(self._template.colors["muted"]))
                c.drawString(left_margin, y_position, location)
                y_position -= 12

            # Highlights
            highlights = exp.get("highlights", [])
            for highlight in highlights:
                if not highlight:
                    continue

                if y_position < 50:
                    c.showPage()
                    y_position = self._template.page_size[1] - self._template.margins["top"]

                c.setFont(self._template.fonts["body"], 10)
                c.setFillColor(hex_to_reportlab(self._template.colors["text"]))

                # Bullet
                c.drawString(left_margin, y_position, "•")

                # Text with word wrap
                bullet_x = left_margin + self._template.spacing["bullet_indent"]
                max_width = usable_width - self._template.spacing["bullet_indent"]
                words = highlight.split()
                line = ""
                for word in words:
                    test_line = f"{line} {word}".strip()
                    if c.stringWidth(test_line, self._template.fonts["body"], 10) < max_width:
                        line = test_line
                    else:
                        if line:
                            c.drawString(bullet_x, y_position, line)
                            y_position -= 14
                        line = word

                if line:
                    c.drawString(bullet_x, y_position, line)
                    y_position -= 14

            y_position -= self._template.spacing["item_gap"]

        return y_position

    def _render_education_section(
        self,
        c,
        education: List[Dict[str, Any]],
        left_margin: int,
        y_position: int,
        usable_width: int,
    ) -> int:
        """Render education section."""
        # Section title
        c.setFont(self._template.fonts["accent"], 11)
        c.setFillColor(hex_to_reportlab(self._template.colors["primary"]))
        c.drawString(left_margin, y_position, "EDUCATION")
        y_position -= 5

        # Underline
        c.setStrokeColor(hex_to_reportlab(self._template.colors["primary"]))
        c.setLineWidth(0.5)
        c.line(left_margin, y_position, left_margin + usable_width, y_position)
        y_position -= self._template.spacing["line_gap"] + 5

        for edu in education:
            if y_position < 80:
                c.showPage()
                y_position = self._template.page_size[1] - self._template.margins["top"]

            # Degree and field
            c.setFont(self._template.fonts["heading"], 11)
            c.setFillColor(hex_to_reportlab(self._template.colors["text"]))
            degree = edu.get("degree", "")
            field = edu.get("field_of_study", "")
            degree_text = f"{degree} in {field}" if field else degree
            c.drawString(left_margin, y_position, degree_text)

            # Institution
            institution = edu.get("institution", "")
            if institution:
                c.setFont(self._template.fonts["body"], 10)
                c.setFillColor(hex_to_reportlab(self._template.colors["secondary"]))
                c.drawString(left_margin, y_position - 15, institution)

            # Date
            start_date = edu.get("start_date", "")
            end_date = edu.get("end_date", "")
            date_str = f"{start_date} - {end_date}" if end_date else start_date
            if date_str.strip(" -"):
                c.setFont(self._template.fonts["body"], 9)
                c.setFillColor(hex_to_reportlab(self._template.colors["muted"]))
                c.drawRightString(left_margin + usable_width, y_position, date_str)

            y_position -= 30

        return y_position

    def _render_skills_section(
        self,
        c,
        skills: List[Dict[str, Any]],
        left_margin: int,
        y_position: int,
        usable_width: int,
    ) -> int:
        """Render skills section."""
        # Section title
        c.setFont(self._template.fonts["accent"], 11)
        c.setFillColor(hex_to_reportlab(self._template.colors["primary"]))
        c.drawString(left_margin, y_position, "SKILLS")
        y_position -= 5

        # Underline
        c.setStrokeColor(hex_to_reportlab(self._template.colors["primary"]))
        c.setLineWidth(0.5)
        c.line(left_margin, y_position, left_margin + usable_width, y_position)
        y_position -= self._template.spacing["line_gap"] + 5

        # Group by category
        grouped: Dict[str, List[str]] = {}
        for skill in skills:
            cat = skill.get("category", "General")
            if cat not in grouped:
                grouped[cat] = []
            grouped[cat].append(skill.get("name", ""))

        c.setFont(self._template.fonts["body"], 10)
        for category, skill_names in grouped.items():
            if y_position < 50:
                c.showPage()
                y_position = self._template.page_size[1] - self._template.margins["top"]

            # Category label
            c.setFont(self._template.fonts["accent"], 10)
            c.setFillColor(hex_to_reportlab(self._template.colors["primary"]))
            c.drawString(left_margin, y_position, f"{category}:")

            # Skills
            c.setFont(self._template.fonts["body"], 10)
            c.setFillColor(hex_to_reportlab(self._template.colors["text"]))
            skills_text = " • ".join(skill_names)
            c.drawString(left_margin + 60, y_position, skills_text)
            y_position -= 18

        return y_position

    def _render_projects_section(
        self,
        c,
        projects: List[Dict[str, Any]],
        left_margin: int,
        y_position: int,
        usable_width: int,
    ) -> int:
        """Render projects section."""
        # Section title
        c.setFont(self._template.fonts["accent"], 11)
        c.setFillColor(hex_to_reportlab(self._template.colors["primary"]))
        c.drawString(left_margin, y_position, "PROJECTS")
        y_position -= 5

        # Underline
        c.setStrokeColor(hex_to_reportlab(self._template.colors["primary"]))
        c.setLineWidth(0.5)
        c.line(left_margin, y_position, left_margin + usable_width, y_position)
        y_position -= self._template.spacing["line_gap"] + 5

        for proj in projects:
            if y_position < 80:
                c.showPage()
                y_position = self._template.page_size[1] - self._template.margins["top"]

            # Project name
            c.setFont(self._template.fonts["heading"], 11)
            c.setFillColor(hex_to_reportlab(self._template.colors["text"]))
            c.drawString(left_margin, y_position, proj.get("name", ""))
            y_position -= 15

            # Description
            description = proj.get("description", "")
            if description:
                c.setFont(self._template.fonts["body"], 10)
                c.setFillColor(hex_to_reportlab(self._template.colors["text"]))

                # Word wrap
                words = description.split()
                line = ""
                for word in words:
                    test_line = f"{line} {word}".strip()
                    if c.stringWidth(test_line, self._template.fonts["body"], 10) < usable_width:
                        line = test_line
                    else:
                        if line:
                            c.drawString(left_margin, y_position, line)
                            y_position -= 14
                        line = word

                if line:
                    c.drawString(left_margin, y_position, line)
                    y_position -= 14

            # Technologies
            technologies = proj.get("technologies", [])
            if technologies:
                c.setFont(self._template.fonts["body"], 9)
                c.setFillColor(hex_to_reportlab(self._template.colors["muted"]))
                c.drawString(left_margin, y_position, "Tech: " + " • ".join(technologies))
                y_position -= 14

            y_position -= self._template.spacing["item_gap"]

        return y_position

    def _render_certifications_section(
        self,
        c,
        certifications: List[Dict[str, Any]],
        left_margin: int,
        y_position: int,
        usable_width: int,
    ) -> int:
        """Render certifications section."""
        # Section title
        c.setFont(self._template.fonts["accent"], 11)
        c.setFillColor(hex_to_reportlab(self._template.colors["primary"]))
        c.drawString(left_margin, y_position, "CERTIFICATIONS")
        y_position -= 5

        # Underline
        c.setStrokeColor(hex_to_reportlab(self._template.colors["primary"]))
        c.setLineWidth(0.5)
        c.line(left_margin, y_position, left_margin + usable_width, y_position)
        y_position -= self._template.spacing["line_gap"] + 5

        for cert in certifications:
            if y_position < 50:
                c.showPage()
                y_position = self._template.page_size[1] - self._template.margins["top"]

            # Cert name
            c.setFont(self._template.fonts["heading"], 10)
            c.setFillColor(hex_to_reportlab(self._template.colors["text"]))
            c.drawString(left_margin, y_position, cert.get("name", ""))

            # Date
            date = cert.get("date_obtained", "")
            if date:
                c.setFont(self._template.fonts["body"], 9)
                c.setFillColor(hex_to_reportlab(self._template.colors["muted"]))
                c.drawRightString(left_margin + usable_width, y_position, date)

            y_position -= 15

            # Issuer
            issuer = cert.get("issuer", "")
            if issuer:
                c.setFont(self._template.fonts["body"], 9)
                c.setFillColor(hex_to_reportlab(self._template.colors["secondary"]))
                c.drawString(left_margin, y_position, issuer)
                y_position -= 12

            # Credential ID
            credential_id = cert.get("credential_id", "")
            if credential_id:
                c.setFont(self._template.fonts["body"], 8)
                c.setFillColor(hex_to_reportlab(self._template.colors["muted"]))
                c.drawString(left_margin, y_position, f"ID: {credential_id}")
                y_position -= 12

            y_position -= self._template.spacing["line_gap"]

        return y_position


# ─── Renderer Factory ──────────────────────────────────────────────────────

def get_renderer(template_name: str = "default") -> PDFRenderer:
    """Get a renderer for the specified template."""
    template = TEMPLATES.get(template_name, TEMPLATES["default"])
    return PDFRenderer(template)


def list_templates() -> List[str]:
    """List available template names."""
    return list(TEMPLATES.keys())
