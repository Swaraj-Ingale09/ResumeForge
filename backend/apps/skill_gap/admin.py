from django.contrib import admin
from .models import SkillGapAnalysis, SkillGapProgress, SkillTaxonomy


@admin.register(SkillGapAnalysis)
class SkillGapAnalysisAdmin(admin.ModelAdmin):
    list_display = ["user", "target_role", "overall_match", "created_at"]
    list_filter = ["created_at", "target_role"]
    search_fields = ["user__email", "target_role"]
    readonly_fields = ["ai_raw_response", "created_at", "updated_at"]


@admin.register(SkillGapProgress)
class SkillGapProgressAdmin(admin.ModelAdmin):
    list_display = ["user", "skill_name", "status", "hours_invested", "updated_at"]
    list_filter = ["status", "created_at"]
    search_fields = ["user__email", "skill_name"]


@admin.register(SkillTaxonomy)
class SkillTaxonomyAdmin(admin.ModelAdmin):
    list_display = ["name", "category", "market_demand", "trending"]
    list_filter = ["category", "trending"]
    search_fields = ["name", "aliases"]
