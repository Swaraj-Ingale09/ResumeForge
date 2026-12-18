"""Minimal PDF operations model."""
from django.db import models


class PDFOperation(models.Model):
    user = models.ForeignKey(
        "users.User",
        on_delete=models.CASCADE,
        related_name="pdf_operations",
    )
    operation_type = models.CharField(max_length=50)
    status = models.CharField(max_length=20, default="pending")
    result_file = models.FileField(upload_to="pdf_results/", blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.operation_type} - {self.status}"
