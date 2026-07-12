"""
Tests for GitHub Integration models.
"""

import pytest
from apps.users.models import User
from apps.github_integration.models import GitHubProfile, GitHubRepository, GitHubProject


@pytest.fixture
def user(db):
    return User.objects.create_user(
        email="github@test.com",
        username="githubuser",
        password="TestPass123!",
    )


@pytest.fixture
def profile(user):
    return GitHubProfile.objects.create(
        user=user,
        github_id=12345678,
        username="testdev",
        display_name="Test Developer",
        bio="Full-stack developer",
        avatar_url="https://avatars.githubusercontent.com/u/12345678",
        profile_url="https://github.com/testdev",
        public_repos=25,
        followers=150,
        following=50,
    )


@pytest.fixture
def repo(profile):
    return GitHubRepository.objects.create(
        profile=profile,
        repo_id=987654321,
        name="awesome-project",
        full_name="testdev/awesome-project",
        description="A really awesome project",
        url="https://github.com/testdev/awesome-project",
        language="Python",
        stars_count=250,
        forks_count=45,
        topics=["python", "django", "web"],
    )


@pytest.mark.django_db
class TestGitHubProfile:
    """Tests for GitHubProfile model."""

    def test_create_profile(self, profile):
        assert profile.username == "testdev"
        assert profile.public_repos == 25
        assert profile.followers == 150

    def test_profile_str(self, profile):
        assert "testdev" in str(profile)
        assert "github@test.com" in str(profile)

    def test_one_to_one_constraint(self, user):
        GitHubProfile.objects.create(user=user, github_id=111, username="a", profile_url="https://github.com/a")
        with pytest.raises(Exception):
            GitHubProfile.objects.create(user=user, github_id=222, username="b", profile_url="https://github.com/b")


@pytest.mark.django_db
class TestGitHubRepository:
    """Tests for GitHubRepository model."""

    def test_create_repo(self, repo):
        assert repo.name == "awesome-project"
        assert repo.language == "Python"
        assert repo.stars_count == 250
        assert "python" in repo.topics

    def test_repo_str(self, repo):
        assert str(repo) == "testdev/awesome-project"

    def test_repo_ordering(self, profile):
        GitHubRepository.objects.create(
            profile=profile, repo_id=1, name="low-stars", full_name="testdev/low-stars", stars_count=5
        )
        GitHubRepository.objects.create(
            profile=profile, repo_id=2, name="high-stars", full_name="testdev/high-stars", stars_count=500
        )
        repos = list(profile.repositories.all())
        assert repos[0].stars_count == 500
        assert repos[1].stars_count == 5

    def test_repo_unique_id(self, profile):
        GitHubRepository.objects.create(
            profile=profile, repo_id=999, name="a", full_name="t/a"
        )
        with pytest.raises(Exception):
            GitHubRepository.objects.create(
                profile=profile, repo_id=999, name="b", full_name="t/b"
            )


@pytest.mark.django_db
class TestGitHubProject:
    """Tests for GitHubProject model."""

    def test_create_project(self, user, repo):
        project = GitHubProject.objects.create(
            user=user,
            repository=repo,
            custom_title="Awesome Django Project",
            custom_description="Built with Django and PostgreSQL",
            highlights=["REST API", "Auth system"],
            technologies=["Python", "Django", "PostgreSQL"],
            order=1,
            is_featured=True,
        )
        assert project.custom_title == "Awesome Django Project"
        assert project.is_featured is True

    def test_project_str(self, user, repo):
        project = GitHubProject.objects.create(user=user, repository=repo, custom_title="My Project")
        assert str(project) == "My Project"

    def test_project_uses_repo_name_if_no_custom(self, user, repo):
        project = GitHubProject.objects.create(user=user, repository=repo)
        assert str(project) == "awesome-project"
