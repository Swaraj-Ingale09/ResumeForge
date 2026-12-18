"""
PDF operations views for ResumeForge.

Optimized with:
  - Caching layer for generated PDFs
  - Profiling for performance monitoring
  - Template-based rendering
  - Thread-safe font registration
"""

import io
import logging
import time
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
    """
    Convert resume data to PDF with caching and profiling.

    Optimizations:
      - Cache check before rendering
      - Template-based rendering
      - Font preloading
      - Memory-efficient streaming
    """
    from rest_framework.parsers import JSONParser
    from .caching import get_pdf_cache, make_cache_key
    from .profiling import profile_context

    data = JSONParser().parse(request)
    resume_data = data.get("resume_data", {})
    template_id = data.get("template_id", "default")
    force_rebuild = data.get("force_rebuild", False)

    if not resume_data:
        return Response(
            {"error": "No resume data provided"},
            status=status.HTTP_400_BAD_REQUEST,
        )

    try:
        # Check cache first
        cache = get_pdf_cache()
        cache_key = make_cache_key(resume_data, template_id)

        if not force_rebuild:
            cached_pdf = cache.get(cache_key)
            if cached_pdf:
                logger.debug(f"Cache hit for {cache_key}")
                from django.http import HttpResponse
                response = HttpResponse(cached_pdf, content_type="application/pdf")
                response["Content-Disposition"] = 'attachment; filename="resume.pdf"'
                response["X-Cache"] = "HIT"
                return response

        # Render PDF with profiling
        with profile_context("pdf_render") as prof:
            from .renderer import get_renderer

            renderer = get_renderer(template_id)
            pdf_buffer = renderer.render(resume_data)

        # Cache the result
        cache.set(cache_key, pdf_buffer.getvalue())

        # Return response
        from django.http import HttpResponse
        pdf_buffer.seek(0)
        response = HttpResponse(pdf_buffer.read(), content_type="application/pdf")
        response["Content-Disposition"] = 'attachment; filename="resume.pdf"'
        response["X-Cache"] = "MISS"
        response["X-Render-Time-Ms"] = str(prof.duration_ms)
        response["X-Memory-Peak-Kb"] = str(prof.memory_peak_kb)

        return response

    except ImportError as e:
        logger.error(f"Missing dependency: {e}")
        return Response(
            {"error": f"PDF generation requires additional packages: {str(e)}"},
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
def convert_to_pdf_bulk(request: Request) -> Response:
    """
    Convert multiple resumes to PDF in batch.

    Optimized for:
      - Parallel rendering
      - Shared font cache
      - Memory-efficient streaming
    """
    from rest_framework.parsers import JSONParser
    from .caching import get_pdf_cache, make_cache_key
    from .profiling import profile_context
    from .renderer import get_renderer
    import zipfile

    data = JSONParser().parse(request)
    resumes = data.get("resumes", [])
    template_id = data.get("template_id", "default")

    if not resumes:
        return Response(
            {"error": "No resumes provided"},
            status=status.HTTP_400_BAD_REQUEST,
        )

    try:
        cache = get_pdf_cache()
        renderer = get_renderer(template_id)

        # Create ZIP file
        zip_buffer = io.BytesIO()
        with zipfile.ZipFile(zip_buffer, "w", zipfile.ZIP_DEFLATED) as zip_file:
            for idx, resume_data in enumerate(resumes):
                # Check cache
                cache_key = make_cache_key(resume_data, template_id)
                cached_pdf = cache.get(cache_key)

                if cached_pdf:
                    pdf_bytes = cached_pdf
                else:
                    # Render PDF
                    pdf_buffer = renderer.render(resume_data)
                    pdf_bytes = pdf_buffer.getvalue()
                    cache.set(cache_key, pdf_bytes)

                # Add to ZIP
                filename = f"resume_{idx + 1}.pdf"
                zip_file.writestr(filename, pdf_bytes)

        zip_buffer.seek(0)

        from django.http import HttpResponse
        response = HttpResponse(zip_buffer.read(), content_type="application/zip")
        response["Content-Disposition"] = 'attachment; filename="resumes.zip"'
        return response

    except Exception as e:
        logger.error(f"Error generating bulk PDFs: {e}")
        return Response(
            {"error": f"Failed to generate PDFs: {str(e)}"},
            status=status.HTTP_500_INTERNAL_SERVER_ERROR,
        )


@api_view(["GET"])
@permission_classes([permissions.IsAuthenticated])
def pdf_cache_stats(request: Request) -> Response:
    """Get PDF cache statistics."""
    from .caching import get_pdf_cache

    cache = get_pdf_cache()
    stats = cache.get_stats()

    return Response({
        "cache_stats": stats,
    })


@api_view(["POST"])
@permission_classes([permissions.IsAuthenticated])
def pdf_cache_invalidate(request: Request) -> Response:
    """Invalidate PDF cache entries."""
    from .caching import get_pdf_cache, invalidate_resume_cache
    from rest_framework.parsers import JSONParser

    data = JSONParser().parse(request)
    resume_id = data.get("resume_id")
    clear_all = data.get("clear_all", False)

    cache = get_pdf_cache()

    if clear_all:
        count = cache.clear()
        return Response({
            "message": f"Cleared {count} cache entries",
            "count": count,
        })
    elif resume_id:
        count = invalidate_resume_cache(resume_id)
        return Response({
            "message": f"Invalidated {count} entries for resume {resume_id}",
            "count": count,
        })
    else:
        return Response(
            {"error": "Provide resume_id or set clear_all=true"},
            status=status.HTTP_400_BAD_REQUEST,
        )


@api_view(["POST"])
@permission_classes([permissions.IsAuthenticated])
def parse_layout(request: Request) -> Response:
    """
    Parse PDF with layout-aware extraction (no LLM).
    Returns spatial layout data, section detection, and heuristic-extracted fields.
    Useful for debugging or when AI is not needed.
    """
    if "file" not in request.FILES:
        return Response(
            {"error": "No file provided"},
            status=status.HTTP_400_BAD_REQUEST,
        )

    file = request.FILES["file"]

    if file.name.split(".")[-1].lower() != "pdf":
        return Response(
            {"error": "Only PDF files supported for layout parsing"},
            status=status.HTTP_400_BAD_REQUEST,
        )

    try:
        from parsers.pdf_parser import PDFParser

        parser = PDFParser(use_llm=False)
        parsed_data = parser.parse(io.BytesIO(file.read()))

        return Response({
            "filename": file.name,
            "parsed_data": parsed_data,
            "raw_text": parsed_data.get("raw_text", ""),
        })

    except Exception as e:
        logger.error("Layout parsing failed: %s", e)
        return Response(
            {"error": f"Layout parsing failed: {str(e)}"},
            status=status.HTTP_500_INTERNAL_SERVER_ERROR,
        )


@api_view(["POST"])
@permission_classes([permissions.IsAuthenticated])
def parse_layout_async(request: Request) -> Response:
    """
    Parse PDF with layout+LLM via Celery background task.
    Returns 202 with task_id for polling.
    """
    if "file" not in request.FILES:
        return Response(
            {"error": "No file provided"},
            status=status.HTTP_400_BAD_REQUEST,
        )

    file = request.FILES["file"]

    if file.name.split(".")[-1].lower() != "pdf":
        return Response(
            {"error": "Only PDF files supported for layout parsing"},
            status=status.HTTP_400_BAD_REQUEST,
        )

    try:
        from apps.pdf_operations.tasks import parse_resume_layout

        task = parse_resume_layout.delay(file.read(), file.name)

        return Response(
            {
                "task_id": task.id,
                "status": "PENDING",
                "message": "PDF layout parsing started. Poll /api/pdf/task-status/{task_id}/ for result.",
            },
            status=status.HTTP_202_ACCEPTED,
        )

    except Exception as e:
        logger.error("Failed to start layout parsing task: %s", e)
        return Response(
            {"error": f"Failed to start parsing task: {str(e)}"},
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


@api_view(["GET"])
@permission_classes([permissions.IsAuthenticated])
def list_templates(request: Request) -> Response:
    """List available PDF templates."""
    from .renderer import list_templates, TEMPLATES

    templates = list_templates()
    template_info = {
        name: {
            "name": template.name,
            "colors": template.colors,
        }
        for name, template in TEMPLATES.items()
    }

    return Response({
        "templates": templates,
        "template_info": template_info,
    })
