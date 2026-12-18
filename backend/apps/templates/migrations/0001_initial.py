import uuid
from django.db import migrations, models


class Migration(migrations.Migration):

    initial = True

    dependencies = []

    operations = [
        migrations.CreateModel(
            name="ResumeTemplate",
            fields=[
                (
                    "id",
                    models.UUIDField(
                        default=uuid.uuid4,
                        editable=False,
                        primary_key=True,
                        serialize=False,
                    ),
                ),
                ("name", models.CharField(max_length=100)),
                ("slug", models.SlugField(max_length=120, unique=True)),
                ("description", models.TextField(blank=True, default="")),
                (
                    "category",
                    models.CharField(
                        choices=[
                            ("professional", "Professional"),
                            ("modern", "Modern"),
                            ("creative", "Creative"),
                            ("minimal", "Minimal"),
                            ("executive", "Executive"),
                            ("technical", "Technical"),
                            ("academic", "Academic"),
                        ],
                        max_length=50,
                    ),
                ),
                ("thumbnail_url", models.URLField(blank=True, default="")),
                (
                    "preview_html",
                    models.TextField(
                        default="",
                        help_text="HTML preview of the template",
                    ),
                ),
                (
                    "css_styles",
                    models.TextField(
                        default="",
                        help_text="CSS styles for this template",
                    ),
                ),
                (
                    "layout_config",
                    models.JSONField(
                        default=dict,
                        help_text="Section order, columns, spacing",
                    ),
                ),
                (
                    "color_scheme",
                    models.JSONField(
                        default=dict,
                        help_text="Primary, secondary, accent colors",
                    ),
                ),
                ("is_premium", models.BooleanField(default=False)),
                ("is_active", models.BooleanField(default=True)),
                ("usage_count", models.IntegerField(default=0)),
                ("created_at", models.DateTimeField(auto_now_add=True)),
                ("updated_at", models.DateTimeField(auto_now=True)),
            ],
            options={
                "verbose_name": "Resume Template",
                "verbose_name_plural": "Resume Templates",
                "ordering": ["-usage_count", "name"],
            },
        ),
    ]
