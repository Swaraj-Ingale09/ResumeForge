"""
PDF operations URL configuration for ResumeForge.
"""

from django.urls import path

from .views import (
    upload_resume,
    convert_to_pdf,
    convert_to_pdf_bulk,
    pdf_cache_stats,
    pdf_cache_invalidate,
    parse_linkedin,
    parse_github,
    list_templates,
)

urlpatterns = [
    path("upload/", upload_resume, name="upload-resume"),
    path("convert/", convert_to_pdf, name="convert-to-pdf"),
    path("convert-bulk/", convert_to_pdf_bulk, name="convert-to-pdf-bulk"),
    path("cache/stats/", pdf_cache_stats, name="pdf-cache-stats"),
    path("cache/invalidate/", pdf_cache_invalidate, name="pdf-cache-invalidate"),
    path("templates/", list_templates, name="list-templates"),
    path("parse-linkedin/", parse_linkedin, name="parse-linkedin"),
    path("parse-github/", parse_github, name="parse-github"),
]
