"""
Database indexes and performance optimizations for ResumeForge.
Run this migration to add performance indexes.
"""

from django.db import migrations


class Migration(migrations.Migration):
    """
    Add performance indexes to frequently queried fields.
    """

    dependencies = [
        ("users", "0002_remove_user_supabase_id"),
        ("resumes", "0002_initial"),
        ("analysis", "0003_initial"),
        ("jobs", "0001_initial"),
        ("portfolios", "0001_initial"),
        ("interviews", "0001_initial"),
        ("skill_gap", "0001_initial"),
    ]

    operations = [
        # Users indexes
        migrations.RunSQL(
            sql="CREATE INDEX IF NOT EXISTS idx_users_email ON users (email);",
            reverse_sql="DROP INDEX IF EXISTS idx_users_email;",
        ),
        migrations.RunSQL(
            sql="CREATE INDEX IF NOT EXISTS idx_users_subscription ON users (subscription_tier);",
            reverse_sql="DROP INDEX IF EXISTS idx_users_subscription;",
        ),
        migrations.RunSQL(
            sql="CREATE INDEX IF NOT EXISTS idx_users_created ON users (created_at DESC);",
            reverse_sql="DROP INDEX IF EXISTS idx_users_created;",
        ),

        # Resumes indexes
        migrations.RunSQL(
            sql="CREATE INDEX IF NOT EXISTS idx_resumes_user_id ON resumes (user_id);",
            reverse_sql="DROP INDEX IF EXISTS idx_resumes_user_id;",
        ),
        migrations.RunSQL(
            sql="CREATE INDEX IF NOT EXISTS idx_resumes_status ON resumes (status);",
            reverse_sql="DROP INDEX IF EXISTS idx_resumes_status;",
        ),
        migrations.RunSQL(
            sql="CREATE INDEX IF NOT EXISTS idx_resumes_updated ON resumes (updated_at DESC);",
            reverse_sql="DROP INDEX IF EXISTS idx_resumes_updated;",
        ),
        migrations.RunSQL(
            sql="CREATE INDEX IF NOT EXISTS idx_resumes_public ON resumes (is_public, public_token) WHERE is_public = true;",
            reverse_sql="DROP INDEX IF EXISTS idx_resumes_public;",
        ),

        # Resume sections indexes
        migrations.RunSQL(
            sql='CREATE INDEX IF NOT EXISTS idx_resume_sections_resume ON resume_sections (resume_id, "order");',
            reverse_sql="DROP INDEX IF EXISTS idx_resume_sections_resume;",
        ),

        # Resume versions indexes
        migrations.RunSQL(
            sql="CREATE INDEX IF NOT EXISTS idx_resume_versions_resume ON resume_versions (resume_id, version_number DESC);",
            reverse_sql="DROP INDEX IF EXISTS idx_resume_versions_resume;",
        ),

        # Analyses indexes
        migrations.RunSQL(
            sql="CREATE INDEX IF NOT EXISTS idx_analyses_resume ON resume_analyses (resume_id);",
            reverse_sql="DROP INDEX IF EXISTS idx_analyses_resume;",
        ),
        migrations.RunSQL(
            sql="CREATE INDEX IF NOT EXISTS idx_analyses_user ON resume_analyses (user_id);",
            reverse_sql="DROP INDEX IF EXISTS idx_analyses_user;",
        ),
        migrations.RunSQL(
            sql="CREATE INDEX IF NOT EXISTS idx_analyses_created ON resume_analyses (created_at DESC);",
            reverse_sql="DROP INDEX IF EXISTS idx_analyses_created;",
        ),

        # Bullet points indexes
        migrations.RunSQL(
            sql="CREATE INDEX IF NOT EXISTS idx_bullet_points_resume ON bullet_points (resume_id);",
            reverse_sql="DROP INDEX IF EXISTS idx_bullet_points_resume;",
        ),
        migrations.RunSQL(
            sql="CREATE INDEX IF NOT EXISTS idx_bullet_points_user ON bullet_points (user_id);",
            reverse_sql="DROP INDEX IF EXISTS idx_bullet_points_user;",
        ),

        # Cover letters indexes
        migrations.RunSQL(
            sql="CREATE INDEX IF NOT EXISTS idx_cover_letters_user ON cover_letters (user_id);",
            reverse_sql="DROP INDEX IF EXISTS idx_cover_letters_user;",
        ),
        migrations.RunSQL(
            sql="CREATE INDEX IF NOT EXISTS idx_cover_letters_resume ON cover_letters (resume_id);",
            reverse_sql="DROP INDEX IF EXISTS idx_cover_letters_resume;",
        ),

        # Job indexes
        migrations.RunSQL(
            sql="CREATE INDEX IF NOT EXISTS idx_jobs_user ON jobs (user_id);",
            reverse_sql="DROP INDEX IF EXISTS idx_jobs_user;",
        ),
        migrations.RunSQL(
            sql="CREATE INDEX IF NOT EXISTS idx_jobs_status ON jobs (status);",
            reverse_sql="DROP INDEX IF EXISTS idx_jobs_status;",
        ),
        migrations.RunSQL(
            sql="CREATE INDEX IF NOT EXISTS idx_jobs_company ON jobs (company);",
            reverse_sql="DROP INDEX IF EXISTS idx_jobs_company;",
        ),

        # Portfolios indexes
        migrations.RunSQL(
            sql="CREATE INDEX IF NOT EXISTS idx_portfolios_user ON portfolios (user_id);",
            reverse_sql="DROP INDEX IF EXISTS idx_portfolios_user;",
        ),
        migrations.RunSQL(
            sql="CREATE INDEX IF NOT EXISTS idx_portfolios_deployed ON portfolios (is_deployed) WHERE is_deployed = true;",
            reverse_sql="DROP INDEX IF EXISTS idx_portfolios_deployed;",
        ),

        # Interview sessions indexes
        migrations.RunSQL(
            sql="CREATE INDEX IF NOT EXISTS idx_interview_sessions_user ON interview_sessions (user_id);",
            reverse_sql="DROP INDEX IF EXISTS idx_interview_sessions_user;",
        ),
        migrations.RunSQL(
            sql="CREATE INDEX IF NOT EXISTS idx_interview_sessions_resume ON interview_sessions (resume_id);",
            reverse_sql="DROP INDEX IF EXISTS idx_interview_sessions_resume;",
        ),

        # Skill gap analyses indexes
        migrations.RunSQL(
            sql="CREATE INDEX IF NOT EXISTS idx_skill_gap_user ON skill_gap_analyses (user_id);",
            reverse_sql="DROP INDEX IF EXISTS idx_skill_gap_user;",
        ),
        migrations.RunSQL(
            sql="CREATE INDEX IF NOT EXISTS idx_skill_gap_role ON skill_gap_analyses (target_role);",
            reverse_sql="DROP INDEX IF EXISTS idx_skill_gap_role;",
        ),

        # Audit trails indexes (if table exists)
        migrations.RunSQL(
            sql="""
                CREATE INDEX IF NOT EXISTS idx_audit_trails_user_action 
                ON audit_trails (user_id, action);
            """,
            reverse_sql="DROP INDEX IF EXISTS idx_audit_trails_user_action;",
        ),
        migrations.RunSQL(
            sql="""
                CREATE INDEX IF NOT EXISTS idx_audit_trails_resource 
                ON audit_trails (resource_type, resource_id);
            """,
            reverse_sql="DROP INDEX IF EXISTS idx_audit_trails_resource;",
        ),
        migrations.RunSQL(
            sql="""
                CREATE INDEX IF NOT EXISTS idx_audit_trails_created 
                ON audit_trails (created_at DESC);
            """,
            reverse_sql="DROP INDEX IF EXISTS idx_audit_trails_created;",
        ),
    ]
