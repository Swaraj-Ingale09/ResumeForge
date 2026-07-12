"""
Migrations for PromptTemplate, AIUsageLog, AIUsageSummary.
"""

from django.conf import settings
from django.db import migrations, models
import django.db.models.deletion


class Migration(migrations.Migration):

    dependencies = [
        migrations.swappable_dependency(settings.AUTH_USER_MODEL),
        ("ai_services", "0001_initial"),
    ]

    operations = [
        migrations.CreateModel(
            name="PromptTemplate",
            fields=[
                (
                    "id",
                    models.BigAutoField(
                        auto_created=True,
                        primary_key=True,
                        serialize=False,
                        verbose_name="ID",
                    ),
                ),
                (
                    "created_at",
                    models.DateTimeField(auto_now_add=True),
                ),
                (
                    "updated_at",
                    models.DateTimeField(auto_now=True),
                ),
                (
                    "is_deleted",
                    models.BooleanField(default=False, db_index=True),
                ),
                (
                    "deleted_at",
                    models.DateTimeField(blank=True, null=True),
                ),
                ("name", models.CharField(max_length=200, db_index=True)),
                (
                    "category",
                    models.CharField(
                        choices=[
                            ("resume_analysis", "Resume Analysis"),
                            ("bullet_generation", "Bullet Generation"),
                            ("cover_letter", "Cover Letter"),
                            ("skill_gap", "Skill Gap Analysis"),
                            ("interview_question", "Interview Question"),
                            ("portfolio_blurb", "Portfolio Blurb"),
                            ("career_advice", "Career Advice"),
                        ],
                        db_index=True,
                        max_length=50,
                    ),
                ),
                ("version", models.PositiveIntegerField(default=1)),
                (
                    "template",
                    models.TextField(
                        help_text="Prompt template with {variable} placeholders"
                    ),
                ),
                ("system_prompt", models.TextField(blank=True, default="")),
                (
                    "variables",
                    models.JSONField(
                        default=list,
                        help_text="List of variable names used in the template",
                    ),
                ),
                ("is_active", models.BooleanField(default=True)),
                (
                    "model_hint",
                    models.CharField(
                        blank=True,
                        default="",
                        help_text="Suggested model for this prompt (e.g. 'qwen3', 'gpt-4')",
                        max_length=100,
                    ),
                ),
                ("temperature", models.FloatField(default=0.7)),
                ("max_tokens", models.PositiveIntegerField(default=2048)),
                ("description", models.TextField(blank=True, default="")),
                (
                    "created_by",
                    models.ForeignKey(
                        blank=True,
                        null=True,
                        on_delete=django.db.models.deletion.SET_NULL,
                        related_name="prompt_templates",
                        to=settings.AUTH_USER_MODEL,
                    ),
                ),
            ],
            options={
                "ordering": ["category", "name", "-version"],
                "unique_together": {("name", "version")},
                "db_table": "prompt_templates",
            },
        ),
        migrations.CreateModel(
            name="AIUsageLog",
            fields=[
                (
                    "id",
                    models.BigAutoField(
                        auto_created=True,
                        primary_key=True,
                        serialize=False,
                        verbose_name="ID",
                    ),
                ),
                ("created_at", models.DateTimeField(auto_now_add=True)),
                ("updated_at", models.DateTimeField(auto_now=True)),
                ("is_deleted", models.BooleanField(default=False, db_index=True)),
                ("deleted_at", models.DateTimeField(blank=True, null=True)),
                (
                    "provider",
                    models.CharField(
                        choices=[
                            ("groq", "Groq"),
                            ("openai", "OpenAI"),
                            ("claude", "Claude"),
                            ("ollama", "Ollama"),
                        ],
                        db_index=True,
                        max_length=20,
                    ),
                ),
                ("model", models.CharField(max_length=100)),
                ("task_type", models.CharField(db_index=True, max_length=50)),
                (
                    "status",
                    models.CharField(
                        choices=[
                            ("success", "Success"),
                            ("error", "Error"),
                            ("timeout", "Timeout"),
                            ("rate_limited", "Rate Limited"),
                            ("fallback", "Fallback"),
                        ],
                        db_index=True,
                        max_length=20,
                    ),
                ),
                ("input_tokens", models.PositiveIntegerField(default=0)),
                ("output_tokens", models.PositiveIntegerField(default=0)),
                ("total_tokens", models.PositiveIntegerField(default=0)),
                (
                    "estimated_cost_usd",
                    models.DecimalField(decimal_places=6, default=0, max_digits=10),
                ),
                ("latency_ms", models.PositiveIntegerField(default=0)),
                (
                    "ttft_ms",
                    models.PositiveIntegerField(
                        default=0,
                        help_text="Time to first token in milliseconds",
                    ),
                ),
                ("prompt_version", models.PositiveIntegerField(blank=True, null=True)),
                ("input_text", models.TextField(blank=True, default="")),
                ("output_text", models.TextField(blank=True, default="")),
                ("error_message", models.TextField(blank=True, default="")),
                ("error_code", models.CharField(blank=True, default="", max_length=50)),
                ("retry_count", models.PositiveIntegerField(default=0)),
                ("metadata", models.JSONField(blank=True, default=dict)),
                (
                    "user",
                    models.ForeignKey(
                        blank=True,
                        null=True,
                        on_delete=django.db.models.deletion.SET_NULL,
                        related_name="ai_usage_logs",
                        to=settings.AUTH_USER_MODEL,
                    ),
                ),
                (
                    "prompt_template",
                    models.ForeignKey(
                        blank=True,
                        null=True,
                        on_delete=django.db.models.deletion.SET_NULL,
                        related_name="usage_logs",
                        to="ai_services.prompttemplate",
                    ),
                ),
            ],
            options={
                "ordering": ["-created_at"],
                "db_table": "ai_usage_logs",
            },
        ),
        migrations.CreateModel(
            name="AIUsageSummary",
            fields=[
                (
                    "id",
                    models.BigAutoField(
                        auto_created=True,
                        primary_key=True,
                        serialize=False,
                        verbose_name="ID",
                    ),
                ),
                ("date", models.DateField(db_index=True)),
                ("provider", models.CharField(db_index=True, max_length=20)),
                ("task_type", models.CharField(db_index=True, max_length=50)),
                ("call_count", models.PositiveIntegerField(default=0)),
                ("success_count", models.PositiveIntegerField(default=0)),
                ("error_count", models.PositiveIntegerField(default=0)),
                ("total_input_tokens", models.PositiveIntegerField(default=0)),
                ("total_output_tokens", models.PositiveIntegerField(default=0)),
                ("total_tokens", models.PositiveIntegerField(default=0)),
                (
                    "total_cost_usd",
                    models.DecimalField(decimal_places=6, default=0, max_digits=10),
                ),
                ("avg_latency_ms", models.PositiveIntegerField(default=0)),
                ("p95_latency_ms", models.PositiveIntegerField(default=0)),
                (
                    "user",
                    models.ForeignKey(
                        on_delete=django.db.models.deletion.CASCADE,
                        related_name="ai_usage_summaries",
                        to=settings.AUTH_USER_MODEL,
                    ),
                ),
            ],
            options={
                "unique_together": {("user", "date", "provider", "task_type")},
                "db_table": "ai_usage_summaries",
            },
        ),
        migrations.AddIndex(
            model_name="aiusagelog",
            index=models.Index(
                fields=["user", "provider", "created_at"],
                name="ai_usage_usi_use_idx",
            ),
        ),
        migrations.AddIndex(
            model_name="aiusagelog",
            index=models.Index(
                fields=["task_type", "status"],
                name="ai_usage_tas_idx",
            ),
        ),
    ]
