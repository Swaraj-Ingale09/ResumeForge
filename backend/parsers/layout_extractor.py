"""
Layout-aware PDF text extraction using pdfminer.six.

Extracts spatial layout information (position, font size, font weight)
from PDF files to identify headers, sections, and content structure
through heuristics rather than regex alone.

Falls back to PyPDF2 for simple text extraction if pdfminer is unavailable.
"""

from __future__ import annotations

import io
import logging
import re
from dataclasses import dataclass, field
from typing import Any, List, Optional, Tuple

logger = logging.getLogger(__name__)


# ─── Data Structures ───────────────────────────────────────────────────────

@dataclass
class TextBlock:
    """A block of text with spatial and style metadata."""
    text: str
    x: float
    y: float
    width: float
    height: float
    font_name: str = ""
    font_size: float = 0
    is_bold: bool = False
    is_italic: bool = False
    line_count: int = 1

    @property
    def is_header(self) -> bool:
        """Heuristic: block is a header if font is bold/large."""
        return self.is_bold and self.font_size >= 11

    @property
    def is_large_header(self) -> bool:
        """Heuristic: block is a section header."""
        return self.is_bold and self.font_size >= 12

    @property
    def center_x(self) -> float:
        return self.x + self.width / 2

    @property
    def bottom_y(self) -> float:
        return self.y + self.height


@dataclass
class PageLayout:
    """Layout information for a single PDF page."""
    page_number: int
    width: float
    height: float
    blocks: List[TextBlock] = field(default_factory=list)

    @property
    def median_font_size(self) -> float:
        """Median font size across all blocks (body text estimate)."""
        sizes = [b.font_size for b in self.blocks if b.font_size > 0]
        if not sizes:
            return 10.0
        sizes.sort()
        return sizes[len(sizes) // 2]


@dataclass
class LayoutDocument:
    """Complete layout information for a PDF document."""
    pages: List[PageLayout] = field(default_factory=list)
    raw_text: str = ""

    @property
    def all_blocks(self) -> List[TextBlock]:
        """All blocks across all pages."""
        blocks = []
        for page in self.pages:
            blocks.extend(page.blocks)
        return blocks

    @property
    def body_font_size(self) -> float:
        """Estimated body font size (median of all blocks)."""
        if self.pages:
            return self.pages[0].median_font_size
        return 10.0


# ─── PDF Layout Extraction ────────────────────────────────────────────────

def extract_layout(file_content: io.BytesIO) -> LayoutDocument:
    """
    Extract layout information from a PDF file.

    Tries pdfminer first (spatial + font info), falls back to PyPDF2 (text only).
    """
    file_content.seek(0)
    try:
        return _extract_with_pdfminer(file_content)
    except ImportError:
        logger.warning("pdfminer.six not available, falling back to PyPDF2")
        file_content.seek(0)
        return _extract_with_pypdf2(file_content)
    except Exception as e:
        logger.error("pdfminer extraction failed: %s, falling back to PyPDF2", e)
        file_content.seek(0)
        return _extract_with_pypdf2(file_content)


def _extract_with_pdfminer(file_content: io.BytesIO) -> LayoutDocument:
    """Extract layout using pdfminer.six for spatial analysis."""
    from pdfminer.high_level import extract_pages
    from pdfminer.layout import LTTextContainer, LTChar, LTAnno, LTFigure

    doc = LayoutDocument()
    raw_text_parts = []

    for page_num, page_layout in enumerate(extract_pages(file_content)):
        page = PageLayout(
            page_number=page_num + 1,
            width=page_layout.width,
            height=page_layout.height,
        )

        # Collect text containers
        text_blocks = _collect_text_blocks(page_layout, page_layout.height)
        page.blocks = text_blocks
        doc.pages.append(page)

        # Build raw text
        for block in text_blocks:
            raw_text_parts.append(block.doc)

    doc.raw_text = "\n".join(raw_text_parts)
    return doc


def _collect_text_blocks(layout_obj, page_height: float, depth: int = 0) -> List[TextBlock]:
    """Recursively collect text blocks from pdfminer layout objects."""
    from pdfminer.layout import LTTextContainer, LTChar, LTAnno

    blocks = []

    for obj in layout_obj:
        if isinstance(obj, LTTextContainer):
            block = _parse_text_container(obj, page_height)
            if block and block.text.strip():
                blocks.append(block)
        elif hasattr(obj, "__iter__") and not isinstance(obj, (LTChar, LTAnno)):
            blocks.extend(_collect_text_blocks(obj, page_height, depth + 1))

    return blocks


def _parse_text_container(container, page_height: float) -> Optional[TextBlock]:
    """Parse an LTTextContainer into a TextBlock with font metadata."""
    from pdfminer.layout import LTChar

    text_parts = []
    font_sizes = []
    font_names = []
    is_bold = False
    is_italic = False

    for text_line in container:
        line_text = ""
        for char_obj in text_line:
            if hasattr(char_obj, "get_text"):
                char_text = char_obj.get_text()
                line_text += char_text

                if isinstance(char_obj, LTChar):
                    font_sizes.append(char_obj.size)
                    font_names.append(char_obj.fontname)
                    fname = char_obj.fontname.lower()
                    if "bold" in fname:
                        is_bold = True
                    if "italic" in fname or "oblique" in fname:
                        is_italic = True

        text_parts.append(line_text.rstrip())

    full_text = "\n".join(text_parts).strip()
    if not full_text:
        return None

    # Get dominant font size (most common)
    font_size = _dominant_font_size(font_sizes)

    # Position
    x = container.x0
    y = page_height - container.y1  # Convert to top-down coordinates
    width = container.x1 - container.x0
    height = container.y1 - container.y0

    return TextBlock(
        text=full_text,
        x=x,
        y=y,
        width=width,
        height=height,
        font_name=font_names[0] if font_names else "",
        font_size=font_size,
        is_bold=is_bold,
        is_italic=is_italic,
        line_count=len(text_parts),
    )


def _dominant_font_size(sizes: List[float]) -> float:
    """Get the most common font size from a list."""
    if not sizes:
        return 10.0
    from collections import Counter
    counter = Counter(round(s, 1) for s in sizes)
    return counter.most_common(1)[0][0]


def _extract_with_pypdf2(file_content: io.BytesIO) -> LayoutDocument:
    """Fallback extraction using PyPDF2 (no layout info)."""
    try:
        import PyPDF2
        reader = PyPDF2.PdfReader(file_content)
        doc = LayoutDocument()
        raw_text_parts = []

        for page_num, page in enumerate(reader.pages):
            text = page.extract_text() or ""
            page_layout = PageLayout(
                page_number=page_num + 1,
                width=612,  # Default letter width
                height=792,
            )

            # Create blocks from lines (no font info)
            for line in text.split("\n"):
                line = line.strip()
                if line:
                    page_layout.blocks.append(TextBlock(
                        text=line,
                        x=0, y=0, width=0, height=0,
                        font_size=10,
                        is_bold=False,
                    ))

            doc.pages.append(page_layout)
            raw_text_parts.append(text)

        doc.raw_text = "\n".join(raw_text_parts)
        return doc

    except ImportError:
        raise ImportError("Either pdfminer.six or PyPDF2 must be installed")


# ─── Layout-Based Section Detection ───────────────────────────────────────

# Known section headers (normalized lowercase)
SECTION_HEADERS = {
    "summary", "professional summary", "objective", "profile", "about", "overview",
    "experience", "work experience", "employment", "professional experience",
    "work history", "career history",
    "education", "academic", "qualifications", "educational background",
    "skills", "technical skills", "core competencies", "expertise", "key skills",
    "projects", "portfolio", "personal projects",
    "certifications", "licenses", "credentials",
    "achievements", "accomplishments", "awards", "honors",
    "languages", "volunteer", "interests", "references",
}

# Section groupings for structured output
SECTION_MAP = {
    "summary": "summary",
    "professional summary": "summary",
    "objective": "summary",
    "profile": "summary",
    "about": "summary",
    "overview": "summary",
    "experience": "experience",
    "work experience": "experience",
    "employment": "experience",
    "professional experience": "experience",
    "work history": "experience",
    "career history": "experience",
    "education": "education",
    "academic": "education",
    "qualifications": "education",
    "educational background": "education",
    "skills": "skills",
    "technical skills": "skills",
    "core competencies": "skills",
    "expertise": "skills",
    "key skills": "skills",
    "projects": "projects",
    "portfolio": "projects",
    "personal projects": "projects",
    "certifications": "certifications",
    "licenses": "certifications",
    "credentials": "certifications",
}


def detect_sections(layout: LayoutDocument) -> List[dict]:
    """
    Detect resume sections using layout analysis.

    Uses font size, bold weight, and position to identify section headers,
    then groups content lines under each header.
    """
    blocks = layout.all_blocks
    if not blocks:
        return []

    body_size = layout.body_font_size
    sections = []
    current_header = None
    current_content = []

    for block in blocks:
        text = block.text.strip()
        if not text:
            continue

        # Check if this block is a section header
        is_header = _is_section_header(block, body_size)

        if is_header:
            # Save previous section
            if current_header and current_content:
                sections.append({
                    "title": current_header,
                    "content": current_content,
                    "type": _classify_section(current_header),
                })
            current_header = text
            current_content = []
        else:
            if current_header:
                # Add lines individually for better granularity
                for line in text.split("\n"):
                    line = line.strip()
                    if line:
                        current_content.append(line)

    # Don't forget the last section
    if current_header and current_content:
        sections.append({
            "title": current_header,
            "content": current_content,
            "type": _classify_section(current_header),
        })

    return sections


def _is_section_header(block: TextBlock, body_size: float) -> bool:
    """
    Determine if a text block is a section header using layout heuristics.

    Rules:
    1. Font size >= body_size + 1 AND bold
    2. Font size >= body_size + 2 (even without bold)
    3. ALL CAPS text with font size >= body_size
    4. Known section header text
    """
    text_lower = block.text.lower().strip()

    # Rule 4: Known section header
    if text_lower in SECTION_HEADERS:
        return True

    # Check partial matches (e.g., "WORK EXPERIENCE" matches "experience")
    for header in SECTION_HEADERS:
        if text_lower.startswith(header):
            return True

    # Rule 1: Bold and larger than body
    if block.is_bold and block.font_size >= body_size + 1:
        return True

    # Rule 2: Significantly larger
    if block.font_size >= body_size + 2:
        return True

    # Rule 3: ALL CAPS and at least body size
    if block.text.isupper() and len(block.text) > 3 and block.font_size >= body_size:
        return True

    return False


def _classify_section(title: str) -> str:
    """Map a section title to a canonical type."""
    title_lower = title.lower().strip()
    for key, section_type in SECTION_MAP.items():
        if key in title_lower:
            return section_type
    return "other"


def extract_contact_from_blocks(blocks: List[TextBlock]) -> dict:
    """
    Extract contact information using layout position and content heuristics.

    Contact info is typically at the top of the page, centered or left-aligned,
    in a smaller font than headers.
    """
    contact = {
        "name": "",
        "email": "",
        "phone": "",
        "location": "",
        "linkedin": "",
        "github": "",
        "website": "",
    }

    if not blocks:
        return contact

    # Sort by Y position (top of page first)
    top_blocks = sorted(blocks, key=lambda b: b.y)[:10]

    email_re = re.compile(r'[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}')
    phone_re = re.compile(r'(?:\+?\d{1,3}[-.\s]?)?\(?\d{2,4}\)?[-.\s]?\d{3,4}[-.\s]?\d{3,4}')
    linkedin_re = re.compile(r'linkedin\.com/in/[a-zA-Z0-9_-]+', re.I)
    github_re = re.compile(r'github\.com/[a-zA-Z0-9_-]+', re.I)

    for block in top_blocks:
        text = block.text.strip()
        if not text:
            continue

        # Email
        if not contact["email"]:
            m = email_re.search(text)
            if m:
                contact["email"] = m.group(0)
                continue

        # Phone
        if not contact["phone"]:
            m = phone_re.search(text)
            if m and len(text) < 30:
                contact["phone"] = m.group(0)
                continue

        # LinkedIn
        if not contact["linkedin"]:
            m = linkedin_re.search(text)
            if m:
                contact["linkedin"] = m.group(0)
                continue

        # GitHub
        if not contact["github"]:
            m = github_re.search(text)
            if m:
                contact["github"] = m.group(0)
                continue

    # Name: first block that doesn't look like contact info
    for block in top_blocks:
        text = block.text.strip()
        if not text or len(text) > 60:
            continue
        if "@" in text or re.search(r'\d{3}', text):
            continue
        if any(kw in text.lower() for kw in ["resume", "cv", "contact", "summary"]):
            continue
        # Prefer bold/large text for name
        if block.is_bold or block.font_size > 12:
            contact["name"] = text
            break

    # If no bold name found, use first short line
    if not contact["name"]:
        for block in top_blocks:
            text = block.text.strip()
            if text and len(text) < 40 and "@" not in text and not re.search(r'\d{3}', text):
                contact["name"] = text
                break

    return contact
