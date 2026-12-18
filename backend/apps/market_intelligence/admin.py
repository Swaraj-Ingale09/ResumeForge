"""
Django admin configuration for Market Intelligence app.
"""

from django.contrib import admin
from .models import SalaryTrend, SkillDemand, CompanyInsight, RoleEvolutionPath, UserMarketAnalysis


@admin.register(SalaryTrend)
class SalaryTrendAdmin(admin.ModelAdmin):
    list_display = ('role_title', 'location', 'experience_level', 'salary_median', 'sample_size', 'last_updated')
    list_filter = ('location', 'experience_level', 'data_source', 'last_updated')
    search_fields = ('role_title', 'location')
    readonly_fields = ('id', 'created_at', 'last_updated')
    fieldsets = (
        ('Basic Info', {
            'fields': ('id', 'role_title', 'location', 'experience_level')
        }),
        ('Salary Data', {
            'fields': ('salary_min', 'salary_max', 'salary_median', 'salary_mean', 'currency')
        }),
        ('Statistics', {
            'fields': ('percentile_data', 'sample_size', 'data_source')
        }),
        ('Metadata', {
            'fields': ('created_at', 'last_updated')
        }),
    )


@admin.register(SkillDemand)
class SkillDemandAdmin(admin.ModelAdmin):
    list_display = ('skill_name', 'role_title', 'demand_level', 'trending_direction', 'salary_impact', 'job_posting_count')
    list_filter = ('skill_category', 'demand_level', 'trending_direction', 'data_source')
    search_fields = ('skill_name', 'role_title')
    readonly_fields = ('id', 'created_at', 'last_updated')
    fieldsets = (
        ('Skill Info', {
            'fields': ('id', 'skill_name', 'skill_category', 'role_title')
        }),
        ('Market Data', {
            'fields': ('demand_level', 'trending_direction', 'growth_rate', 'job_posting_count')
        }),
        ('Impact', {
            'fields': ('salary_impact', 'time_to_hire_impact')
        }),
        ('Metadata', {
            'fields': ('data_source', 'created_at', 'last_updated')
        }),
    )


@admin.register(CompanyInsight)
class CompanyInsightAdmin(admin.ModelAdmin):
    list_display = ('company_name', 'company_size', 'hiring_velocity', 'interview_process_days', 'employee_satisfaction_score')
    list_filter = ('company_size', 'industry', 'data_source')
    search_fields = ('company_name', 'industry')
    readonly_fields = ('id', 'created_at', 'last_updated')
    fieldsets = (
        ('Company Info', {
            'fields': ('id', 'company_name', 'website_url', 'industry', 'company_size')
        }),
        ('Hiring & Process', {
            'fields': ('hiring_velocity', 'interview_process_days', 'average_salary')
        }),
        ('Culture', {
            'fields': ('employee_satisfaction_score',)
        }),
        ('Details', {
            'fields': ('top_asked_questions', 'tech_stack')
        }),
        ('Metadata', {
            'fields': ('data_source', 'created_at', 'last_updated')
        }),
    )


@admin.register(RoleEvolutionPath)
class RoleEvolutionPathAdmin(admin.ModelAdmin):
    list_display = ('from_role', 'to_role', 'transition_probability', 'average_salary_jump', 'difficulty_score', 'success_rate')
    list_filter = ('data_source',)
    search_fields = ('from_role', 'to_role')
    readonly_fields = ('id', 'created_at', 'updated_at')
    fieldsets = (
        ('Roles', {
            'fields': ('id', 'from_role', 'to_role')
        }),
        ('Transition Data', {
            'fields': ('transition_probability', 'average_salary_jump', 'average_time_to_transition')
        }),
        ('Difficulty', {
            'fields': ('difficulty_score', 'success_rate')
        }),
        ('Skills', {
            'fields': ('required_skills_new', 'required_skills_existing')
        }),
        ('Metadata', {
            'fields': ('data_source', 'created_at', 'updated_at')
        }),
    )


@admin.register(UserMarketAnalysis)
class UserMarketAnalysisAdmin(admin.ModelAdmin):
    list_display = ('user', 'target_role', 'location', 'calculated_at', 'expires_at')
    list_filter = ('location', 'calculated_at')
    search_fields = ('user__email', 'target_role')
    readonly_fields = ('id', 'calculated_at')
    fieldsets = (
        ('User & Role', {
            'fields': ('id', 'user', 'target_role', 'location')
        }),
        ('Analysis', {
            'fields': ('skills', 'analysis_result')
        }),
        ('Validity', {
            'fields': ('calculated_at', 'expires_at')
        }),
    )
