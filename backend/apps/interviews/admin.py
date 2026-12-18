"""
Admin configuration for interviews app.
"""

from django.contrib import admin
from .models import InterviewSession, InterviewQuestion, InterviewFeedback


@admin.register(InterviewSession)
class InterviewSessionAdmin(admin.ModelAdmin):
    list_display = ("title", "user", "difficulty", "question_count", "score", "is_completed", "created_at")
    search_fields = ("title", "user__email")
    list_filter = ("difficulty", "is_completed", "created_at")
    readonly_fields = ("id", "created_at", "updated_at")
    ordering = ("-created_at",)


@admin.register(InterviewQuestion)
class InterviewQuestionAdmin(admin.ModelAdmin):
    list_display = ("session", "question_type", "order", "score", "time_spent_seconds")
    search_fields = ("question_text",)
    list_filter = ("question_type", "created_at")
    readonly_fields = ("id", "created_at")
    ordering = ("order",)


@admin.register(InterviewFeedback)
class InterviewFeedbackAdmin(admin.ModelAdmin):
    list_display = ("session", "overall_score", "communication_score", "technical_score", "problem_solving_score")
    search_fields = ("session__title",)
    readonly_fields = ("id", "created_at")
