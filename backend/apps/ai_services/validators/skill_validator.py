"""
Skill Whitelist Validator — prevents AI from inventing skills.

Strategy:
    1. Maintain a curated whitelist of ~2000 real skills across all categories
    2. Normalize AI-generated skill names (lowercase, strip whitespace)
    3. Fuzzy-match against whitelist using edit distance + prefix matching
    4. Flag skills that are >80% similar to known skills (possible typo)
    5. REJECT skills that have zero overlap with known skills (invented)
    6. Sanitize: remove invented skills, keep only validated ones
"""

from __future__ import annotations

import re
from typing import Any, Dict, List, Optional, Set, Tuple

from .base import (
    BaseValidator,
    ValidationCode,
    ValidationSeverity,
    ValidationResult,
)


# ─── Curated Skill Whitelist ────────────────────────────────────────────────
# ~2000 real skills. This is the single source of truth.
# Organized by category for O(1) lookup after normalization.

SKILL_WHITELIST: Dict[str, Set[str]] = {
    "programming_languages": {
        # Mainstream
        "python", "javascript", "typescript", "java", "c++", "c#", "ruby", "go",
        "golang", "rust", "php", "swift", "kotlin", "scala", "r", "matlab",
        "perl", "haskell", "elixir", "erlang", "clojure", "f#", "julia",
        "dart", "lua", "assembly", "fortran", "cobol", "lisp", "prolog",
        "sql", "nosql", "plsql", "tsql", "transact-sql",
        # Web
        "html", "css", "sass", "scss", "less", "stylus", "postcss",
        "html5", "css3", "jsx", "tsx",
        # Systems
        "c", "objective-c", "assembly language", "zig", "nim", "v",
        "groovy", "powershell", "bash", "shell scripting", "zsh",
        # Data/ML
        "julia language", "sas", "spss", "stata",
        # Mobile
        "swiftUI", "kotlin multiplatform",
        # Other
        "webassembly", "wasm", "glsl", "hlsl",
    },
    "frameworks_libraries": {
        # Frontend
        "react", "reactjs", "react.js", "next.js", "nextjs", "next",
        "vue", "vuejs", "vue.js", "nuxt", "nuxtjs", "nuxt.js",
        "angular", "angularjs", "svelte", "sveltekit", "sveltekit",
        "ember", "emberjs", "backbone", "backbonejs", "jquery",
        "preact", "solidjs", "solid.js", "qwik", "astro",
        "tailwind css", "tailwindcss", "tailwind",
        "bootstrap", "material ui", "mui", "chakra ui", "shadcn",
        "ant design", "antd", "styled-components", "emotion",
        "redux", "zustand", "jotai", "recoil", "mobx", "pinia",
        "vuex", "ngrx", "redux toolkit",
        # Backend
        "node.js", "nodejs", "node", "express", "expressjs",
        "django", "flask", "fastapi", "pyramid", "bottle",
        "spring", "spring boot", "springboot", "spring framework",
        "rails", "ruby on rails", "sinatra",
        "laravel", "symfony", "codeigniter",
        "asp.net", "aspnet", ".net", "dotnet", "blazor",
        "nest.js", "nestjs", "adonis",
        "gin", "fiber", "echo", "chi",
        "actix", "axum", "rocket",
        # Mobile
        "react native", "flutter", "ionic", "xamarin", "expo",
        "swiftui", "jetpack compose", "kotlin multiplatform",
        # Testing
        "jest", "mocha", "chai", "jasmine", "vitest",
        "pytest", "unittest", "nose", "tox",
        "selenium", "cypress", "playwright", "puppeteer",
        "junit", "testng", "mockito", "wiremock",
        "rspec", "minitest",
        "xctest", "espresso",
        # Data science
        "pandas", "numpy", "scipy", "scikit-learn", "sklearn",
        "tensorflow", "keras", "pytorch", "torch",
        "matplotlib", "seaborn", "plotly", "bokeh",
        "jupyter", "jupyter notebook", "jupyterlab",
        "apache spark", "pyspark", "dask", "polars",
        "hugging face", "transformers", "langchain", "llamaindex",
        "opencv", "nltk", "spacy", "gensim",
        "xgboost", "lightgbm", "catboost",
        # DevOps/Cloud
        "terraform", "ansible", "puppet", "chef",
        "packer", "vagrant", "consul", "vault",
        "istio", "envoy", "linkerd",
        # CMS
        "wordpress", "drupal", "joomla", "shopify",
        "contentful", "strapi", "sanity",
    },
    "cloud_platforms": {
        "aws", "amazon web services", "ec2", "s3", "lambda", "ecs", "eks",
        "rds", "dynamodb", "cloudfront", "sqs", "sns", "iam", "vpc",
        "azure", "microsoft azure", "azure devops",
        "gcp", "google cloud", "google cloud platform",
        "firebase", "supabase", "netlify", "vercel",
        "heroku", "digitalocean", "linode", "vultr",
        "cloudflare", "fly.io", "railway", "render",
        "openstack", "vmware", "vsphere",
    },
    "databases": {
        "postgresql", "postgres", "mysql", "mariadb", "sqlite",
        "mongodb", "redis", "elasticsearch", "opensearch",
        "dynamodb", "cassandra", "couchdb", "neo4j",
        "oracle", "sql server", "mssql", "ibm db2",
        "firebase firestore", "realtime database",
        "timescaledb", "influxdb", "clickhouse", "druid",
        "cockroachdb", "yugabyte", "planetscale", "tidb",
        "memcached", "riak",
        # ORMs
        "sqlalchemy", "django orm", "sequelize", "prisma",
        "typeorm", "knex", "drizzle", "mongoose", "ActiveRecord",
        "hibernate", "jpa", "mybatis",
    },
    "devops_tools": {
        "docker", "kubernetes", "k8s", "helm", "kustomize",
        "ci/cd", "cicd", "jenkins", "github actions", "gitlab ci",
        "circleci", "travis ci", "bitbucket pipelines",
        "argocd", "flux", "tekton",
        "prometheus", "grafana", "datadog", "new relic", "splunk",
        "nagios", "zabbix", "pagerduty", "opsgenie",
        "nginx", "apache", "caddy", "haproxy",
        "linux", "ubuntu", "centos", "debian", "red hat", "rhel",
        "bash scripting", "shell scripting", "powershell",
        "git", "github", "gitlab", "bitbucket", "svn",
        "make", "cmake", "gradle", "maven", "npm", "yarn", "pnpm",
        "pip", "poetry", "pipenv", "conda",
        "vagrant", "packer", "pulumi", "cloudformation",
        "istio", "envoy", "consul", "vault", "nomad",
    },
    "ai_ml": {
        "machine learning", "deep learning", "artificial intelligence",
        "natural language processing", "nlp", "computer vision",
        "reinforcement learning", "generative ai", "genai",
        "tensorflow", "pytorch", "keras", "scikit-learn",
        "hugging face transformers", "langchain", "llamaindex",
        "openai api", "anthropic api", "groq api",
        "ollama", "llama", "gpt", "bert", "transformer",
        "neural network", "convolutional neural network", "cnn",
        "recurrent neural network", "rnn", "lstm", "gru",
        "generative adversarial network", "gan",
        "diffusion model", "stable diffusion", "midjourney",
        " rag", "retrieval augmented generation", "vector database",
        "chromadb", "pinecone", "weaviate", "qdrant", "milvus",
        "mlflow", "wandb", "neptune", "dvc",
        "jupyter", "notebook", "google colab",
        "feature engineering", "feature store",
        "model deployment", "model serving", "tensorrt", "onnx",
        "mlops", "data pipeline", "etl",
    },
    "security": {
        "oauth", "jwt", "openid connect", "saml", "sso",
        "https", "ssl", "tls", "certificate management",
        "cors", "csrf", "xss prevention", "sql injection prevention",
        "owasp", "owasp top 10", "penetration testing",
        "vulnerability assessment", "security audit",
        "firewall", "ids", "ips", "siem",
        "active directory", "ldap", "rbac", "abac",
        "encryption", "decryption", "hashing", "bcrypt", "argon2",
        "soc 2", "gdpr", "hipaa", "pci dss", "iso 27001",
        "nist", "cis benchmarks",
        "fortify", "sonarqube", "snyk", "dependabot",
        "waf", "cloudflare security",
    },
    "design_ux": {
        "figma", "sketch", "adobe xd", "invision", "zeplin",
        "photoshop", "illustrator", "indesign", "after effects",
        "premiere pro", "lightroom", "blender", "maya",
        "canva", "miro", "whimsical", "balsamiq",
        "wireframing", "prototyping", "user research",
        "usability testing", "a/b testing", "user interviews",
        "design thinking", "human-centered design",
        "accessibility", "wcag", "section 508",
        "responsive design", "mobile-first design",
        "design system", "atomic design",
        "interaction design", "visual design",
        "information architecture", "user journey mapping",
        "persona development", "empathy mapping",
    },
    "project_management": {
        "agile", "scrum", "kanban", "lean", "waterfall",
        "sprint planning", "daily standup", "retrospective",
        "jira", "confluence", "asana", "trello", "monday.com",
        "notion", "linear", "clickup", "basecamp",
        "pmp", "prince2", "safe", "less",
        "risk management", "scope management", "stakeholder management",
        "budget management", "resource allocation",
        "gantt chart", "critical path", "earned value",
        "product owner", "scrum master", "release train engineer",
    },
    "soft_skills": {
        "leadership", "communication", "teamwork", "collaboration",
        "problem solving", "critical thinking", "analytical thinking",
        "time management", "organization", "prioritization",
        "adaptability", "flexibility", "resilience",
        "mentoring", "coaching", "training",
        "negotiation", "persuasion", "influence",
        "presentation", "public speaking", "written communication",
        "interpersonal skills", "emotional intelligence",
        "conflict resolution", "active listening",
        "attention to detail", "quality focus",
        "customer focus", "client relations",
        "self-motivated", "proactive", "initiative",
        "creativity", "innovation", "strategic thinking",
        "decision making", "judgment", "accountability",
    },
    "methodologies": {
        "microservices", "monolith", "serverless", "event-driven",
        "domain-driven design", "ddd", "hexagonal architecture",
        "clean architecture", "clean code", "solid principles",
        "tdd", "bdd", "test-driven development",
        "pair programming", "mob programming",
        "code review", "pull request",
        "refactoring", "technical debt",
        "ci/cd", "continuous integration", "continuous deployment",
        "infrastructure as code", "configuration management",
        "12-factor app", "twelve-factor",
        "rest api", "restful api", "graphql", "grpc", "websocket",
        "message queue", "event streaming", "pub/sub",
        "saga pattern", "cqrs", "event sourcing",
        "load balancing", "caching", "rate limiting",
    },
    "data_engineering": {
        "etl", "elt", "data pipeline", "data warehouse", "data lake",
        "apache airflow", "airflow", "luigi", "prefect", "dagster",
        "apache kafka", "kafka", "rabbitmq", "amazon sqs",
        "apache spark", "pyspark", "flink", "storm",
        "snowflake", "bigquery", "redshift", "databricks",
        "dbt", "dataform",
        "looker", "tableau", "power bi", "metabase",
        "apache hive", "presto", "trino",
        "data modeling", "star schema", "snowflake schema",
        "data governance", "data quality", "data catalog",
        "apache hadoop", "hdfs", "mapreduce",
    },
    "blockchain": {
        "ethereum", "solidity", "web3", "smart contract",
        "bitcoin", "blockchain", "defi", "nft",
        "hardhat", "truffle", "foundry",
        "metamask", "wallet connect",
        "solana", "rust", "move",
    },
    "game_development": {
        "unity", "unreal engine", "godot",
        "c++", "c#", "gdscript",
        "game design", "level design", "3d modeling",
        "blender", "maya", "zbrush",
        "opengl", "vulkan", "directx",
    },
    "misc_professional": {
        "technical writing", "documentation",
        "presentation", "slide design",
        "email etiquette", "business communication",
        "cross-functional", "cross-functional collaboration",
        "vendor management", "procurement",
        "change management", "organizational change",
        "business analysis", "requirements gathering",
        "process improvement", "continuous improvement",
        "kaizen", "six sigma", "lean six sigma",
        "iso 9001", "iso 14001",
        "supply chain", "logistics", "inventory management",
        "crm", "salesforce", "hubspot", "zoho",
        "erp", "sap", "oracle erp",
        "financial modeling", "valuation", "accounting",
        "gaap", "ifrs", "tax preparation",
        "recruitment", "talent acquisition", "hris",
        "compensation", "benefits administration",
        "content marketing", "seo", "sem", "ppc",
        "social media marketing", "email marketing",
        "google analytics", "google tag manager",
        "copywriting", "content strategy",
    },
}

# Flatten for O(1) lookup
_ALL_SKILLS: Set[str] = set()
_SKILL_TO_CATEGORY: Dict[str, str] = {}
for _cat, _skills in SKILL_WHITELIST.items():
    for _skill in _skills:
        _normalized = _skill.lower().strip()
        _ALL_SKILLS.add(_normalized)
        _SKILL_TO_CATEGORY[_normalized] = _cat


# ─── Fuzzy Matching ─────────────────────────────────────────────────────────

def _levenshtein_distance(s1: str, s2: str) -> int:
    """Compute Levenshtein edit distance. O(n*m) but called on short strings."""
    if len(s1) < len(s2):
        return _levenshtein_distance(s2, s1)
    if len(s2) == 0:
        return len(s1)
    prev_row = range(len(s2) + 1)
    for i, c1 in enumerate(s1):
        curr_row = [i + 1]
        for j, c2 in enumerate(s2):
            insertions = prev_row[j + 1] + 1
            deletions = curr_row[j] + 1
            substitutions = prev_row[j] + (c1 != c2)
            curr_row.append(min(insertions, deletions, substitutions))
        prev_row = curr_row
    return prev_row[-1]


def _find_closest_skill(skill_name: str, max_distance: int = 2) -> Optional[Tuple[str, int]]:
    """Find the closest matching skill in the whitelist. Returns (skill, distance) or None."""
    normalized = skill_name.lower().strip()
    if not normalized:
        return None

    # Exact match
    if normalized in _ALL_SKILLS:
        return (normalized, 0)

    # Prefix match (e.g., "react.js" → "react")
    for known in _ALL_SKILLS:
        if known.startswith(normalized) or normalized.startswith(known):
            return (known, 1)

    # Edit distance match (for typos like "pythn" → "python")
    best_match = None
    best_distance = max_distance + 1
    for known in _ALL_SKILLS:
        dist = _levenshtein_distance(normalized, known)
        if dist < best_distance:
            best_distance = dist
            best_match = known

    if best_distance <= max_distance:
        return (best_match, best_distance)
    return None


# ─── Validator ───────────────────────────────────────────────────────────────

class SkillWhitelistValidator(BaseValidator):
    """
    Validates AI-generated skills against a curated whitelist.

    Checks performed:
      1. Skill name is non-empty and reasonable length
      2. Skill name matches a known skill (exact, prefix, or fuzzy)
      3. Skill category is valid
      4. Skill proficiency is valid enum value
      5. No duplicate skills
      6. Total skill count is reasonable (1-50)

    Sanitization:
      - Invented skills are REMOVED from the data
      - Fuzzy-matched skills are CORRECTED to the canonical name
      - Invalid categories are mapped to "Other"
      - Invalid proficiency levels are reset to "intermediate"
    """

    name = "skill_whitelist"
    description = "Validates skills against curated whitelist, removes invented skills"

    VALID_CATEGORIES = {
        "programming languages", "programming_languages",
        "frameworks", "frameworks_libraries", "libraries",
        "tools", "devops", "devops_tools",
        "databases", "database",
        "cloud", "cloud_platforms", "cloud services",
        "ai/ml", "ai_ml", "machine learning",
        "design", "design_ux", "ux", "ui",
        "soft skills", "soft_skills",
        "methodologies", "methodology",
        "security", "devsecops",
        "data", "data_engineering", "data engineering",
        "other", "misc", "miscellaneous",
        "testing", "qa", "quality assurance",
        "mobile", "mobile development",
        "blockchain", "web3",
        "game development", "game_development",
        "project management", "project_management",
        "business", "business skills",
        "certifications", "languages", "soft",
        "frontend", "backend", "fullstack",
    }

    VALID_PROFICIENCY = {"beginner", "intermediate", "advanced", "expert"}

    def validate(self, data: Dict[str, Any], context: Optional[Dict[str, Any]] = None) -> ValidationResult:
        start = self._start_timer()
        result = ValidationResult(validator_name=self.name)
        context = context or {}

        skills = data.get("skills", [])
        if not skills:
            result.processing_time_ms = self._elapsed_ms(start)
            return result

        if not isinstance(skills, list):
            result.add_finding(self._make_finding(
                code=ValidationCode.GENERAL_UNEXPECTED_TYPE,
                severity=ValidationSeverity.CRITICAL,
                message=f"Skills must be a list, got {type(skills).__name__}",
                field_path="skills",
            ))
            result.processing_time_ms = self._elapsed_ms(start)
            return result

        seen_names: Set[str] = set()
        validated_skills: List[Dict[str, Any]] = []

        for idx, skill in enumerate(skills):
            field_path = f"skills[{idx}]"

            if not isinstance(skill, dict):
                result.add_finding(self._make_finding(
                    code=ValidationCode.GENERAL_UNEXPECTED_TYPE,
                    severity=ValidationSeverity.HIGH,
                    message=f"Skill at index {idx} must be a dict, got {type(skill).__name__}",
                    field_path=field_path,
                ))
                continue

            skill_name = (skill.get("name") or "").strip()
            skill_category = (skill.get("category") or "Other").strip()
            skill_proficiency = (skill.get("proficiency") or "intermediate").strip().lower()

            # ── Check 1: Empty name ──
            if not skill_name:
                result.add_finding(self._make_finding(
                    code=ValidationCode.SKILL_NAME_TOO_GENERIC,
                    severity=ValidationSeverity.HIGH,
                    message="Skill name is empty",
                    field_path=f"{field_path}.name",
                    suggested_fix="Remove empty skill entries",
                ))
                continue

            # ── Check 2: Reasonable length ──
            if len(skill_name) > 100:
                result.add_finding(self._make_finding(
                    code=ValidationCode.SKILL_NAME_TOO_GENERIC,
                    severity=ValidationSeverity.MEDIUM,
                    message=f"Skill name too long ({len(skill_name)} chars): '{skill_name[:50]}...'",
                    field_path=f"{field_path}.name",
                    suggested_fix="Skill names should be short (e.g., 'Python', 'React')",
                ))
                skill_name = skill_name[:100]

            # ── Check 3: Whitelist match ──
            match = _find_closest_skill(skill_name)

            if match is None:
                # INVENTED SKILL — block it
                result.add_finding(self._make_finding(
                    code=ValidationCode.SKILL_INVENTED,
                    severity=ValidationSeverity.CRITICAL,
                    message=f"AI-invented skill rejected: '{skill_name}' is not a recognized skill",
                    field_path=f"{field_path}.name",
                    suggested_fix=f"Remove '{skill_name}' or replace with a real skill",
                    invented_skill=skill_name,
                ))
                # Do NOT add to validated_skills — it's stripped
                continue

            canonical_name, distance = match

            if distance > 0:
                # Typo correction
                result.add_finding(self._make_finding(
                    code=ValidationCode.SKILL_INVENTED,
                    severity=ValidationSeverity.LOW,
                    message=f"Skill name corrected: '{skill_name}' → '{canonical_name}'",
                    field_path=f"{field_path}.name",
                    suggested_fix=f"Use canonical name '{canonical_name}'",
                    original=skill_name,
                    corrected=canonical_name,
                ))
            # Always normalize to canonical (lowercase) name
            skill_name = canonical_name

            # ── Check 4: Duplicate ──
            if skill_name.lower() in seen_names:
                result.add_finding(self._make_finding(
                    code=ValidationCode.SKILL_DUPLICATE,
                    severity=ValidationSeverity.LOW,
                    message=f"Duplicate skill removed: '{skill_name}'",
                    field_path=f"{field_path}.name",
                ))
                continue
            seen_names.add(skill_name.lower())

            # ── Check 5: Category validation ──
            if skill_category.lower() not in {c.lower() for c in self.VALID_CATEGORIES}:
                result.add_finding(self._make_finding(
                    code=ValidationCode.SKILL_INVALID_CATEGORY,
                    severity=ValidationSeverity.LOW,
                    message=f"Invalid skill category '{skill_category}' for '{skill_name}', mapped to 'Other'",
                    field_path=f"{field_path}.category",
                ))
                skill_category = "Other"

            # ── Check 6: Proficiency validation ──
            if skill_proficiency not in self.VALID_PROFICIENCY:
                result.add_finding(self._make_finding(
                    code=ValidationCode.SKILL_PROFICIENCY_INVALID,
                    severity=ValidationSeverity.LOW,
                    message=f"Invalid proficiency '{skill_proficiency}' for '{skill_name}', set to 'intermediate'",
                    field_path=f"{field_path}.proficiency",
                ))
                skill_proficiency = "intermediate"

            # ── Sanitize and keep ──
            skill["name"] = skill_name
            skill["category"] = skill_category
            skill["proficiency"] = skill_proficiency
            validated_skills.append(skill)

        # ── Check 7: Total count ──
        if len(validated_skills) > 50:
            result.add_finding(self._make_finding(
                code=ValidationCode.SKILL_NAME_TOO_GENERIC,
                severity=ValidationSeverity.MEDIUM,
                message=f"Too many skills ({len(validated_skills)}). Typical resumes have 10-30.",
                field_path="skills",
                suggested_fix="Keep your most relevant 15-25 skills",
            ))
            validated_skills = validated_skills[:50]

        # ── Mutate data: replace with validated skills ──
        data["skills"] = validated_skills
        result.processing_time_ms = self._elapsed_ms(start)
        return result
