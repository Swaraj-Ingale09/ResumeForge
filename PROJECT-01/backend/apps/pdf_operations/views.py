"""
PDF operations views for ResumeForge.
"""

import io
import logging
from rest_framework import status, permissions
from rest_framework.decorators import api_view, permission_classes
from rest_framework.request import Request
from rest_framework.response import Response
from rest_framework.parsers import MultiPartParser, FormParser

logger = logging.getLogger(__name__)


@api_view(["POST"])
@permission_classes([permissions.IsAuthenticated])
def upload_resume(request: Request) -> Response:
    """Upload and parse a resume file (PDF or DOCX)."""
    if "file" not in request.FILES:
        return Response(
            {"error": "No file provided"},
            status=status.HTTP_400_BAD_REQUEST,
        )

    file = request.FILES["file"]
    file_extension = file.name.split(".")[-1].lower()

    if file_extension not in ("pdf", "docx"):
        return Response(
            {"error": "Unsupported file type. Please upload PDF or DOCX."},
            status=status.HTTP_400_BAD_REQUEST,
        )

    try:
        if file_extension == "pdf":
            from parsers.pdf_parser import PDFParser
            parser = PDFParser()
        else:
            from parsers.docx_parser import DOCXParser
            parser = DOCXParser()

        file_content = file.read()
        parsed_data = parser.parse(io.BytesIO(file_content))

        return Response({
            "filename": file.name,
            "file_type": file_extension,
            "parsed_data": parsed_data,
            "raw_text": parsed_data.get("raw_text", ""),
        })

    except Exception as e:
        logger.error(f"Error parsing file: {e}")
        return Response(
            {"error": f"Failed to parse file: {str(e)}"},
            status=status.HTTP_500_INTERNAL_SERVER_ERROR,
        )


@api_view(["POST"])
@permission_classes([permissions.IsAuthenticated])
def convert_to_pdf(request: Request) -> Response:
    """Convert resume data to PDF."""
    from rest_framework.parsers import JSONParser
    data = JSONParser().parse(request)
    resume_data = data.get("resume_data", {})
    template_id = data.get("template_id", "default")

    if not resume_data:
        return Response(
            {"error": "No resume data provided"},
            status=status.HTTP_400_BAD_REQUEST,
        )

    try:
        from reportlab.lib.pagesizes import letter
        from reportlab.pdfgen import canvas

        buffer = io.BytesIO()
        c = canvas.Canvas(buffer, pagesize=letter)
        width, height = letter

        y_position = height - 50

        name = resume_data.get("name", resume_data.get("contact", {}).get("name", ""))
        if name:
            c.setFont("Helvetica-Bold", 24)
            c.drawString(50, y_position, name)
            y_position -= 30

        contact = resume_data.get("contact", {})
        contact_parts = []
        if contact.get("email"):
            contact_parts.append(contact["email"])
        if contact.get("phone"):
            contact_parts.append(contact["phone"])
        if contact.get("location"):
            contact_parts.append(contact["location"])

        if contact_parts:
            c.setFont("Helvetica", 10)
            c.drawString(50, y_position, " | ".join(contact_parts))
            y_position -= 30

        sections = resume_data.get("sections", [])
        for section in sections:
            section_title = section.get("title", "")
            if section_title:
                c.setFont("Helvetica-Bold", 14)
                c.drawString(50, y_position, section_title.upper())
                y_position -= 5
                c.line(50, y_position, width - 50, y_position)
                y_position -= 20

            items = section.get("items", section.get("content", []))
            if isinstance(items, list):
                for item in items:
                    if y_position < 50:
                        c.showPage()
                        y_position = height - 50

                    if isinstance(item, dict):
                        c.setFont("Helvetica-Bold", 11)
                        c.drawString(50, y_position, item.get("title", item.get("company", "")))
                        y_position -= 15

                        if item.get("description"):
                            c.setFont("Helvetica", 10)
                            description = item["description"][:200]
                            c.drawString(70, y_position, description)
                            y_position -= 15
                    else:
                        c.setFont("Helvetica", 10)
                        c.drawString(70, y_position, str(item)[:100])
                        y_position -= 15

            y_position -= 10

        c.save()
        buffer.seek(0)

        from django.http import HttpResponse
        response = HttpResponse(buffer.getvalue(), content_type="application/pdf")
        response["Content-Disposition"] = 'attachment; filename="resume.pdf"'
        return response

    except ImportError:
        return Response(
            {"error": "PDF generation requires reportlab package"},
            status=status.HTTP_501_NOT_IMPLEMENTED,
        )
    except Exception as e:
        logger.error(f"Error generating PDF: {e}")
        return Response(
            {"error": f"Failed to generate PDF: {str(e)}"},
            status=status.HTTP_500_INTERNAL_SERVER_ERROR,
        )


@api_view(["POST"])
@permission_classes([permissions.IsAuthenticated])
def parse_linkedin(request: Request) -> Response:
    """Parse LinkedIn profile data."""
    data = request.data
    linkedin_url = data.get("url", "")

    if not linkedin_url:
        return Response(
            {"error": "LinkedIn URL is required"},
            status=status.HTTP_400_BAD_REQUEST,
        )

    try:
        from parsers.linkedin_parser import LinkedInParser
        parser = LinkedInParser()
        parsed_data = parser.parse_profile(linkedin_url)
        return Response({"parsed_data": parsed_data})

    except Exception as e:
        logger.error(f"Error parsing LinkedIn: {e}")
        return Response(
            {"error": f"Failed to parse LinkedIn profile: {str(e)}"},
            status=status.HTTP_500_INTERNAL_SERVER_ERROR,
        )


@api_view(["POST"])
@permission_classes([permissions.IsAuthenticated])
def parse_github(request: Request) -> Response:
    """Parse GitHub profile data."""
    data = request.data
    github_url = data.get("url", "")
    access_token = data.get("access_token", "")

    if not github_url:
        return Response(
            {"error": "GitHub URL is required"},
            status=status.HTTP_400_BAD_REQUEST,
        )

    try:
        from parsers.github_parser import GitHubParser
        parser = GitHubParser(access_token=access_token)
        parsed_data = parser.parse_profile(github_url)
        return Response({"parsed_data": parsed_data})

    except Exception as e:
        logger.error(f"Error parsing GitHub: {e}")
        return Response(
            {"error": f"Failed to parse GitHub profile: {str(e)}"},
            status=status.HTTP_500_INTERNAL_SERVER_ERROR,
        )
