"""
DOCX exporter for ResumeForge.

Generates professional .docx files from Resume objects using python-docx.
Supports multiple template styles: professional, modern, creative.
"""

import io
import logging
from typing import Any, Dict, Optional

from docx import Document
from docx.shared import Inches, Pt, Cm, RGBColor
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.enum.style import WD_STYLE_TYPE
from docx.oxml.ns import qn

logger = logging.getLogger(__name__)


class TemplateStyles:
    """Style definitions for different template types."""

    PROFESSIONAL = {
        "name": "Professional",
        "primary_color": RGBColor(0x1A, 0x1A, 0x2E),
        "accent_color": RGBColor(0x16, 0x21, 0x3E),
        "heading_font": "Calibri",
        "body_font": "Calibri",
        "heading_size": Pt(14),
        "subheading_size": Pt(11),
        "body_size": Pt(10),
        "name_size": Pt(22),
        "title_size": Pt(12),
    }
    MODERN = {
        "name": "Modern",
        "primary_color": RGBColor(0x00, 0x7A, 0xCC),
        "accent_color": RGBColor(0x00, 0x5A, 0x9E),
        "heading_font": "Segoe UI",
        "body_font": "Segoe UI",
        "heading_size": Pt(13),
        "subheading_size": Pt(11),
        "body_size": Pt(10),
        "name_size": Pt(24),
        "title_size": Pt(12),
    }
    CREATIVE = {
        "name": "Creative",
        "primary_color": RGBColor(0x6C, 0x3C, 0x97),
        "accent_color": RGBColor(0x9B, 0x59, 0xB6),
        "heading_font": "Georgia",
        "body_font": "Arial",
        "heading_size": Pt(13),
        "subheading_size": Pt(11),
        "body_size": Pt(10),
        "name_size": Pt(26),
        "title_size": Pt(13),
    }


class DOCXExporter:
    """Generates professional DOCX files from resume data."""

    def __init__(self, template_style: str = "professional"):
        self.styles = getattr(TemplateStyles, template_style.upper(), TemplateStyles.PROFESSIONAL)
        self.doc = Document()
        self._setup_styles()

    def _setup_styles(self):
        """Configure document styles."""
        style = self.doc.styles["Normal"]
        font = style.font
        font.name = self.styles["body_font"]
        font.size = self.styles["body_size"]
        font.color.rgb = RGBColor(0x33, 0x33, 0x33)

        pf = style.paragraph_format
        pf.space_before = Pt(0)
        pf.space_after = Pt(2)
        pf.line_spacing = 1.15

    def _add_heading(self, text: str):
        """Add a section heading with consistent styling."""
        p = self.doc.add_paragraph()
        p.alignment = WD_ALIGN_PARAGRAPH.LEFT
        run = p.add_run(text.upper())
        run.bold = True
        run.font.size = self.styles["heading_size"]
        run.font.color.rgb = self.styles["primary_color"]
        run.font.name = self.styles["heading_font"]
        p.paragraph_format.space_before = Pt(14)
        p.paragraph_format.space_after = Pt(4)

        border_p = self.doc.add_paragraph()
        border_p.paragraph_format.space_before = Pt(0)
        border_p.paragraph_format.space_after = Pt(6)
        pPr = border_p._p.get_or_add_pPr()
        pBdr = pPr.makeelement(qn("w:pBdr"), {})
        bottom = pBdr.makeelement(
            qn("w:bottom"),
            {
                qn("w:val"): "single",
                qn("w:sz"): "6",
                qn("w:space"): "1",
                qn("w:color"): "{:02X}{:02X}{:02X}".format(
                    self.styles["primary_color"].red,
                    self.styles["primary_color"].green,
                    self.styles["primary_color"].blue,
                ),
            },
        )
        pBdr.append(bottom)
        pPr.append(pBdr)

    def _add_subheading(self, text: str, right_text: str = ""):
        """Add a subheading (e.g., job title, school name)."""
        p = self.doc.add_paragraph()
        run = p.add_run(text)
        run.bold = True
        run.font.size = self.styles["subheading_size"]
        run.font.name = self.styles["heading_font"]
        run.font.color.rgb = RGBColor(0x22, 0x22, 0x22)

        if right_text:
            tab_run = p.add_run("\t")
            tab_run.font.size = self.styles["body_size"]
            right_run = p.add_run(right_text)
            right_run.font.size = self.styles["body_size"]
            right_run.font.color.rgb = RGBColor(0x66, 0x66, 0x66)
            right_run.italic = True

        p.paragraph_format.space_before = Pt(6)
        p.paragraph_format.space_after = Pt(2)

    def _add_body_text(self, text: str, bold: bool = False, italic: bool = False, color: Optional[RGBColor] = None):
        """Add a body paragraph."""
        p = self.doc.add_paragraph()
        run = p.add_run(text)
        run.font.size = self.styles["body_size"]
        run.font.name = self.styles["body_font"]
        run.bold = bold
        run.italic = italic
        if color:
            run.font.color.rgb = color
        else:
            run.font.color.rgb = RGBColor(0x44, 0x44, 0x44)
        p.paragraph_format.space_before = Pt(1)
        p.paragraph_format.space_after = Pt(2)

    def _add_bullet(self, text: str):
        """Add a bullet point."""
        p = self.doc.add_paragraph(style="List Bullet")
        p.clear()
        run = p.add_run(text)
        run.font.size = self.styles["body_size"]
        run.font.name = self.styles["body_font"]
        run.font.color.rgb = RGBColor(0x44, 0x44, 0x44)
        p.paragraph_format.space_before = Pt(1)
        p.paragraph_format.space_after = Pt(1)
        p.paragraph_format.left_indent = Cm(0.63)

    def _format_date_range(self, start: str, end: str, is_current: bool = False) -> str:
        """Format a date range string."""
        if not start:
            return ""
        end_str = "Present" if is_current else (end or "")
        if end_str:
            return f"{start} – {end_str}"
        return start

    # ── Section Renderers ─────────────────────────────────────────────────

    def _render_personal_info(self, data: Dict[str, Any]):
        """Render personal info header."""
        full_name = " ".join(filter(None, [data.get("first_name", ""), data.get("last_name", "")])).strip()
        if not full_name:
            return

        p = self.doc.add_paragraph()
        p.alignment = WD_ALIGN_PARAGRAPH.CENTER
        run = p.add_run(full_name)
        run.bold = True
        run.font.size = self.styles["name_size"]
        run.font.color.rgb = self.styles["primary_color"]
        run.font.name = self.styles["heading_font"]
        p.paragraph_format.space_after = Pt(2)

        title = data.get("professional_title", "")
        if title:
            tp = self.doc.add_paragraph()
            tp.alignment = WD_ALIGN_PARAGRAPH.CENTER
            tr = tp.add_run(title)
            tr.font.size = self.styles["title_size"]
            tr.font.color.rgb = RGBColor(0x66, 0x66, 0x66)
            tr.font.name = self.styles["body_font"]
            tp.paragraph_format.space_after = Pt(4)

        contact_parts = []
        if data.get("email"):
            contact_parts.append(data["email"])
        if data.get("phone"):
            contact_parts.append(data["phone"])
        if data.get("location"):
            contact_parts.append(data["location"])

        if contact_parts:
            cp = self.doc.add_paragraph()
            cp.alignment = WD_ALIGN_PARAGRAPH.CENTER
            cr = cp.add_run(" | ".join(contact_parts))
            cr.font.size = Pt(9)
            cr.font.color.rgb = RGBColor(0x66, 0x66, 0x66)
            cr.font.name = self.styles["body_font"]
            cp.paragraph_format.space_after = Pt(2)

        links = []
        if data.get("linkedin_url"):
            links.append(data["linkedin_url"])
        if data.get("github_url"):
            links.append(data["github_url"])
        if data.get("website_url"):
            links.append(data["website_url"])

        if links:
            lp = self.doc.add_paragraph()
            lp.alignment = WD_ALIGN_PARAGRAPH.CENTER
            lr = lp.add_run(" | ".join(links))
            lr.font.size = Pt(8)
            lr.font.color.rgb = self.styles["accent_color"]
            lr.font.name = self.styles["body_font"]
            lp.paragraph_format.space_after = Pt(6)

    def _render_summary(self, summary: str):
        """Render professional summary."""
        if not summary:
            return
        self._add_heading("Professional Summary")
        self._add_body_text(summary)

    def _render_experience(self, experience: list):
        """Render work experience section."""
        if not experience:
            return
        self._add_heading("Experience")
        for exp in experience:
            role = exp.get("position", exp.get("role", ""))
            company = exp.get("company", "")
            self._add_subheading(f"{role} — {company}" if company else role)

            date_range = self._format_date_range(
                exp.get("start_date", ""),
                exp.get("end_date", ""),
                exp.get("is_current", False),
            )
            if date_range:
                dp = self.doc.add_paragraph()
                dr = dp.add_run(date_range)
                dr.italic = True
                dr.font.size = Pt(9)
                dr.font.color.rgb = RGBColor(0x88, 0x88, 0x88)
                dp.paragraph_format.space_after = Pt(2)

            for highlight in exp.get("highlights", []):
                if highlight:
                    self._add_bullet(highlight)

    def _render_education(self, education: list):
        """Render education section."""
        if not education:
            return
        self._add_heading("Education")
        for edu in education:
            degree = edu.get("degree", "")
            field = edu.get("field_of_study", "")
            degree_str = f"{degree} in {field}" if field else degree

            institution = edu.get("institution", "")
            self._add_subheading(degree_str, institution)

            date_range = self._format_date_range(edu.get("start_date", ""), edu.get("end_date", ""))
            if date_range:
                dp = self.doc.add_paragraph()
                dr = dp.add_run(date_range)
                dr.italic = True
                dr.font.size = Pt(9)
                dr.font.color.rgb = RGBColor(0x88, 0x88, 0x88)
                dp.paragraph_format.space_after = Pt(2)

            gpa = edu.get("gpa", "")
            if gpa:
                gp = self.doc.add_paragraph()
                gr = gp.add_run(f"GPA: {gpa}")
                gr.font.size = self.styles["body_size"]
                gr.font.color.rgb = RGBColor(0x66, 0x66, 0x66)
                gp.paragraph_format.space_after = Pt(2)

    def _render_skills(self, skills: list):
        """Render skills section, grouped by category."""
        if not skills:
            return
        self._add_heading("Skills")

        categories: Dict[str, list] = {}
        for skill in skills:
            cat = skill.get("category", "General")
            name = skill.get("name", "")
            if name:
                categories.setdefault(cat, []).append(name)

        if len(categories) == 1 and "General" in categories:
            self._add_body_text(", ".join(categories["General"]))
        else:
            for cat, skill_names in categories.items():
                p = self.doc.add_paragraph()
                cat_run = p.add_run(f"{cat}: ")
                cat_run.bold = True
                cat_run.font.size = self.styles["body_size"]
                cat_run.font.name = self.styles["body_font"]
                skill_run = p.add_run(", ".join(skill_names))
                skill_run.font.size = self.styles["body_size"]
                skill_run.font.name = self.styles["body_font"]
                p.paragraph_format.space_after = Pt(2)

    def _render_projects(self, projects: list):
        """Render projects section."""
        if not projects:
            return
        self._add_heading("Projects")
        for proj in projects:
            name = proj.get("name", "")
            desc = proj.get("description", "")
            self._add_subheading(name)
            if desc:
                self._add_body_text(desc)

            tech = proj.get("technologies", proj.get("tech_stack", []))
            if tech:
                tp = self.doc.add_paragraph()
                tr = tp.add_run("Tech: ")
                tr.bold = True
                tr.font.size = Pt(9)
                tr.font.color.rgb = RGBColor(0x66, 0x66, 0x66)
                vr = tp.add_run(", ".join(tech) if isinstance(tech, list) else str(tech))
                vr.font.size = Pt(9)
                vr.font.color.rgb = RGBColor(0x88, 0x88, 0x88)
                tp.paragraph_format.space_after = Pt(2)

            link = proj.get("link", proj.get("url", ""))
            if link:
                lp = self.doc.add_paragraph()
                lr = lp.add_run(f"Link: {link}")
                lr.font.size = Pt(9)
                lr.font.color.rgb = self.styles["accent_color"]
                lp.paragraph_format.space_after = Pt(2)

    def _render_certifications(self, certifications: list):
        """Render certifications section."""
        if not certifications:
            return
        self._add_heading("Certifications")
        for cert in certifications:
            name = cert.get("name", "")
            issuer = cert.get("issuer", cert.get("issuing_organization", ""))
            date = cert.get("date", cert.get("issue_date", ""))

            parts = [name]
            if issuer:
                parts.append(f"— {issuer}")
            if date:
                parts.append(f"({date})")

            self._add_body_text(" ".join(parts), bold=True)

    def _render_languages(self, languages: list):
        """Render languages section."""
        if not languages:
            return
        self._add_heading("Languages")
        lang_parts = []
        for lang in languages:
            name = lang.get("name", lang.get("language", ""))
            proficiency = lang.get("proficiency", lang.get("level", ""))
            if name:
                lang_parts.append(f"{name}" + (f" ({proficiency})" if proficiency else ""))
        if lang_parts:
            self._add_body_text(", ".join(lang_parts))

    # ── Main Export Method ────────────────────────────────────────────────

    def export(self, resume_data: Dict[str, Any]) -> io.BytesIO:
        """
        Generate a DOCX file from resume data.

        Args:
            resume_data: Full resume JSON with personal_info, summary, experience, etc.

        Returns:
            BytesIO object containing the DOCX file.
        """
        self.doc = Document()
        self._setup_styles()

        sections = self.doc.sections
        for section in sections:
            section.top_margin = Cm(1.9)
            section.bottom_margin = Cm(1.9)
            section.left_margin = Cm(2.0)
            section.right_margin = Cm(2.0)

        self._render_personal_info(resume_data.get("personal_info", {}))
        self._render_summary(resume_data.get("summary", ""))
        self._render_experience(resume_data.get("experience", []))
        self._render_education(resume_data.get("education", []))
        self._render_skills(resume_data.get("skills", []))
        self._render_projects(resume_data.get("projects", []))
        self._render_certifications(resume_data.get("certifications", []))
        self._render_languages(resume_data.get("languages", []))

        buffer = io.BytesIO()
        self.doc.save(buffer)
        buffer.seek(0)
        return buffer

    def export_from_model(self, resume) -> io.BytesIO:
        """
        Export directly from a Django Resume model instance.

        Args:
            resume: Resume model instance with parsed_data field.

        Returns:
            BytesIO object containing the DOCX file.
        """
        data = resume.parsed_data if isinstance(resume.parsed_data, dict) else {}
        return self.export(data)


def export_resume_docx(
    resume_data: Dict[str, Any],
    template_style: str = "professional",
) -> io.BytesIO:
    """
    Convenience function to export a resume as DOCX.

    Args:
        resume_data: Full resume JSON.
        template_style: One of 'professional', 'modern', 'creative'.

    Returns:
        BytesIO object with the DOCX content.
    """
    exporter = DOCXExporter(template_style=template_style)
    return exporter.export(resume_data)
