"""
Job tracker views for ResumeForge.
"""

from rest_framework import viewsets, status, permissions
from rest_framework.decorators import action
from rest_framework.request import Request
from rest_framework.response import Response
from django.db.models import Count, Q
from django.utils import timezone

from .models import Job, JobActivity
from .serializers import (
    JobListSerializer,
    JobDetailSerializer,
    JobCreateSerializer,
    JobUpdateSerializer,
    JobActivitySerializer,
    JobStatsSerializer,
)


class JobViewSet(viewsets.ModelViewSet):
    """ViewSet for Job CRUD operations."""

    queryset = Job.objects.select_related("user", "resume", "cover_letter").prefetch_related(
        "activities",
    ).all()
    search_fields = ["title", "company", "status", "location"]
    ordering_fields = ["created_at", "applied_at", "title"]
    ordering = ["-created_at"]

    def get_serializer_class(self):
        if self.action == "list":
            return JobListSerializer
        if self.action == "create":
            return JobCreateSerializer
        if self.action in ("update", "partial_update"):
            return JobUpdateSerializer
        return JobDetailSerializer

    def get_queryset(self):
        """Filter jobs by current user with optional status filter."""
        queryset = Job.objects.select_related("user", "resume", "cover_letter").prefetch_related(
            "activities",
        ).filter(user=self.request.user)
        status_filter = self.request.query_params.get("status")
        if status_filter:
            queryset = queryset.filter(status=status_filter)
        search = self.request.query_params.get("search")
        if search:
            queryset = queryset.filter(
                Q(title__icontains=search) | Q(company__icontains=search)
            )
        return queryset.order_by("-created_at")

    def perform_create(self, serializer) -> None:
        """Set user on create."""
        serializer.save(user=self.request.user)

    def perform_update(self, serializer) -> None:
        """Track status changes."""
        old_status = self.get_object().status
        new_status = serializer.validated_data.get("status", old_status)
        instance = serializer.save()
        if old_status != new_status:
            JobActivity.objects.create(
                job=instance,
                activity_type="status_change",
                description=f"Status changed from {old_status} to {new_status}",
                metadata={"old_status": old_status, "new_status": new_status},
            )

    @action(detail=True, methods=["post"])
    def add_activity(self, request: Request, pk: str = None) -> Response:
        """Add an activity to a job."""
        job = self.get_object()
        serializer = JobActivitySerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        serializer.save(job=job)
        return Response(serializer.data, status=status.HTTP_201_CREATED)

    @action(detail=True, methods=["get"])
    def activities(self, request: Request, pk: str = None) -> Response:
        """Get all activities for a job."""
        job = self.get_object()
        activities = job.activities.all()[:50]
        serializer = JobActivitySerializer(activities, many=True)
        return Response(serializer.data)

    @action(detail=False, methods=["get"])
    def stats(self, request: Request) -> Response:
        """Get job application statistics."""
        jobs = Job.objects.filter(user=request.user)
        total = jobs.count()
        by_status = dict(jobs.values_list("status").annotate(count=Count("id")).values_list("status", "count"))
        recent_activity = JobActivity.objects.filter(
            job__user=request.user
        ).order_by("-created_at")[:10]

        stats_data = {
            "total": total,
            "by_status": by_status,
            "recent_activity": recent_activity,
        }
        serializer = JobStatsSerializer(stats_data)
        return Response(serializer.data)

    @action(detail=True, methods=["post"])
    def mark_applied(self, request: Request, pk: str = None) -> Response:
        """Mark a job as applied."""
        job = self.get_object()
        job.status = "applied"
        job.applied_at = timezone.now()
        job.save(update_fields=["status", "applied_at"])
        JobActivity.objects.create(
            job=job,
            activity_type="resume_sent",
            description="Application submitted",
        )
        return Response(JobDetailSerializer(job).data)
