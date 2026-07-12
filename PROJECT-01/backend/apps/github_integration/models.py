"""
GitHub integration models for ResumeForge.
"""

import uuid
from django.db import models
from django.conf import settings


class GitHubProfile(models.Model):
    """GitHub profile data."""

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    user = models.OneToOneField(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="github_profile")
    github_id = models.IntegerField(unique=True)
    username = models.CharField(max_length=100)
    display_name = models.CharField(max_length=200, blank=True, default="")
    bio = models.TextField(blank=True, default="")
    avatar_url = models.URLField(max_length=500, blank=True, default="")
    profile_url = models.URLField(max_length=500)
    blog = models.URLField(max_length=500, blank=True, default="")
    location = models.CharField(max_length=200, blank=True, default="")
    public_repos = models.IntegerField(default=0)
    public_gists = models.IntegerField(default=0)
    followers = models.IntegerField(default=0)
    following = models.IntegerField(default=0)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = "github_profiles"
        verbose_name = "github profile"
        verbose_name_plural = "github profiles"

    def __str__(self) -> str:
        return f"{self.username} - {self.user.email}"


class GitHubRepository(models.Model):
    """GitHub repository data for portfolio."""

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    profile = models.ForeignKey(GitHubProfile, on_delete=models.CASCADE, related_name="repositories")
    repo_id = models.IntegerField(unique=True)
    name = models.CharField(max_length=200)
    full_name = models.CharField(max_length=400)
    description = models.TextField(blank=True, default="")
    url = models.URLField(max_length=500)
    homepage = models.URLField(max_length=500, blank=True, default="")
    language = models.CharField(max_length=100, blank=True, default="")
    stars_count = models.IntegerField(default=0)
    forks_count = models.IntegerField(default=0)
    watchers_count = models.IntegerField(default=0)
    topics = models.JSONField(default=list, blank=True)
    is_fork = models.BooleanField(default=False)
    is_private = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    pushed_at = models.DateTimeField(null=True, blank=True)

    class Meta:
        db_table = "github_repositories"
        verbose_name = "github repository"
        verbose_name_plural = "github repositories"
        ordering = ["-stars_count", "-pushed_at"]

    def __str__(self) -> str:
        return self.full_name


class GitHubProject(models.Model):
    """Selected projects for resume/portfolio."""

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="github_projects")
    repository = models.ForeignKey(GitHubRepository, on_delete=models.CASCADE, related_name="project_selections")
    resume = models.ForeignKey("resumes.Resume", on_delete=models.CASCADE, related_name="github_projects", null=True, blank=True)
    custom_title = models.CharField(max_length=200, blank=True, default="")
    custom_description = models.TextField(blank=True, default="")
    highlights = models.JSONField(default=list, blank=True)
    technologies = models.JSONField(default=list, blank=True)
    order = models.IntegerField(default=0)
    is_featured = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = "github_projects"
        verbose_name = "github project"
        verbose_name_plural = "github projects"
        ordering = ["order"]

    def __str__(self) -> str:
        return self.custom_title or self.repository.name
