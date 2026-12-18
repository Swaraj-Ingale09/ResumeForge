"""
Celery tasks for PDF operations.
"""

from __future__ import annotations

import io
import logging

from celery import shared_task

logger = logging.getLogger(__name__)


@shared_task(
    bind=True,
    name="pdf_operations.parse_resume_layout",
    max_retries=2,
    soft_time_limit=60,
    time_limit=90,
)
def parse_resume_layout(self, file_content: bytes, filename: str) -> dict:
    """
    Parse PDF with layout-aware extraction + LLM validation.
    Runs asynchronously via Celery to avoid blocking the request.
    """
    try:
        from parsers.pdf_parser import PDFParser

        parser = PDFParser(use_llm=True)
        parsed_data = parser.parse(io.BytesIO(file_content))

        return {
            "status": "completed",
            "filename": filename,
            "parsed_data": parsed_data,
            "raw_text": parsed_data.get("raw_text", ""),
            "parsing_method": parsed_data.get("parsing_method", "unknown"),
            "confidence_score": parsed_data.get("confidence_score", 0),
        }

    except Exception as exc:
        logger.error("Layout parsing task failed: %s", exc)
        try:
            self.retry(exc=exc, countdown=15 * (self.request.retries + 1))
        except self.MaxRetriesExceededError:
            return {
                "status": "failed",
                "filename": filename,
                "error": str(exc),
            }
