from django.urls import path

from . import views

urlpatterns = [
    path("extract-skills/", views.extract_skills, name="skill-gap-extract-skills"),
    path("analyze/", views.analyze_gap, name="skill-gap-analyze"),
    path("parse-jd/", views.parse_jd, name="skill-gap-parse-jd"),
    path("history/", views.analysis_history, name="skill-gap-history"),
    path("analysis/<uuid:analysis_id>/", views.analysis_detail, name="skill-gap-analysis-detail"),
    path("progress/", views.progress_list, name="skill-gap-progress"),
    path("progress/<uuid:progress_id>/", views.progress_update, name="skill-gap-progress-update"),
    path("market-data/", views.market_data, name="skill-gap-market-data"),
    path("suggestions/", views.skill_suggestions, name="skill-gap-suggestions"),
]
