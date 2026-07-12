"""
PDF operations URL configuration for ResumeForge.
"""

from django.urls import path

from .views import upload_resume, convert_to_pdf, parse_linkedin, parse_github

urlpatterns = [
    path("upload/", upload_resume, name="upload-resume"),
    path("convert/", convert_to_pdf, name="convert-to-pdf"),
    path("parse-linkedin/", parse_linkedin, name="parse-linkedin"),
    path("parse-github/", parse_github, name="parse-github"),
]
