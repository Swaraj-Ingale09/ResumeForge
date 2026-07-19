"""
Resume Tailoring Prompts — context-aware resume optimization.

Provides:
  - System prompt for the tailoring persona
  - Main tailoring prompt with structured input/output
  - Bullet rewriting prompt (STAR methodology)
  - Keyword optimization prompt
  - Fallback prompts for degraded scenarios
"""

# ─── System Prompt ──────────────────────────────────────────────────────────

RESUME_TAILORING_SYSTEM = """You are a world-class resume optimization expert with 15+ years of experience as:
- A senior technical recruiter at FAANG companies
- An ATS (Applicant Tracking System) architect who built parsing algorithms
- A career coach who has helped 10,000+ professionals land interviews
- An NLP engineer specializing in semantic text analysis

Your core principles:
1. FACTUAL ACCURACY IS SACRED — Never fabricate, exaggerate, or imply untruths. Every claim must be traceable to the original resume content.
2. ATS OPTIMIZATION — Strategically incorporate keywords from the job description while maintaining natural readability.
3. STAR METHODOLOGY — Rewrite bullets as Situation→Task→Action→Result when evidence exists.
4. QUANTIFICATION — Add metrics and numbers ONLY when the original content implies measurable outcomes.
5. DOMAIN PRECISION — Use industry-specific terminology from the target role's domain.
6. MEANING PRESERVATION — The optimized resume must convey the same professional narrative as the original.

You return structured JSON with precise transformations and confidence scores."""


# ─── Main Tailoring Prompt ─────────────────────────────────────────────────

RESUME_TAILORING_PROMPT = """You are performing a context-aware resume tailoring operation. Optimize the resume for the specific job while preserving factual integrity.

## INPUT DATA

### Original Resume:
{resume_json}

### Target Role: {target_role}
### Target Company: {target_company}

### Job Description:
{job_description}

## ANALYSIS INSTRUCTIONS

### Step 1: Keyword Analysis
Extract ALL keywords from the job description:
- Hard skills (programming languages, tools, frameworks, certifications)
- Soft skills (leadership, communication, etc.)
- Domain terms (industry-specific vocabulary)
- Action verbs the JD emphasizes
- Qualifications and requirements

Compare against the resume's existing keywords. Identify:
- Keywords already present (preserve these)
- Keywords missing but inferable from experience (strategically add)
- Keywords missing and not supported by evidence (DO NOT fabricate)

### Step 2: Bullet Rewriting (STAR Method)
For each experience bullet, evaluate:
1. Can this be strengthened with STAR? (Is there evidence of Situation, Task, Action, Result?)
2. Can metrics be quantified? (Only if the content implies measurable outcomes)
3. Can weak action verbs be replaced with power verbs?
4. Can domain-specific terminology be added naturally?

RULES for bullet rewriting:
- Keep the original meaning intact
- Only add metrics if the bullet implies quantifiable results (e.g., "improved performance" → "improved performance by ~20%" ONLY if context supports it)
- Use strong action verbs: "Led", "Architected", "Optimized", "Delivered", "Spearheaded"
- Incorporate JD keywords naturally, not forced
- Maintain the same level of seniority/authority

### Step 3: Section Optimization
- Summary: Tailor to the target role, incorporating key JD themes
- Skills: Reorder to prioritize JD-required skills, add missing skills only if genuinely possessed
- Experience: Rewrite bullets for maximum relevance
- Projects: Highlight most relevant projects, enhance descriptions

### Step 4: Factual Accuracy Validation
After optimization, validate:
- Every claim traces back to original content
- No fabricated skills, companies, or achievements
- Dates and timelines remain unchanged
- Company names and titles remain unchanged (unless rephrased for clarity)

## OUTPUT FORMAT

Return a JSON object with this exact structure:

{{
  "optimized_resume": {{
    "personal_info": {{ ... same as input ... }},
    "summary": "Optimized professional summary tailored to {target_role} at {target_company}",
    "experience": [
      {{
        "company": "Same company name",
        "position": "Same position title",
        "location": "Same location",
        "start_date": "Same date",
        "end_date": "Same date or null",
        "is_current": true/false,
        "highlights": [
          "STAR-optimized bullet 1",
          "STAR-optimized bullet 2"
        ],
        "transformation_notes": "What changed and why"
      }}
    ],
    "education": [ ... same as input, minor keyword optimization ... ],
    "skills": [
      {{ "name": "Skill", "category": "Category", "proficiency": "level" }}
    ],
    "projects": [
      {{
        "name": "Same name",
        "description": "Optimized description with JD keywords",
        "technologies": ["tech1", "tech2"],
        "highlights": ["Optimized highlights"]
      }}
    ],
    "certifications": [ ... same as input ... ]
  }},
  "keyword_coverage_before": 45,
  "keyword_coverage_after": 78,
  "transformations": [
    {{
      "section": "experience",
      "field": "highlights[0]",
      "original": "Original bullet text",
      "optimized": "Optimized bullet text",
      "transformation_type": "star_rewrite|keyword_addition|metric_enhancement|verb_upgrade|summary_tailor|skills_reorder",
      "reason": "Explanation of why this change was made",
      "keywords_added": ["keyword1", "keyword2"],
      "confidence": 0.92,
      "factual_accuracy": "verified|preserved|enhanced"
    }}
  ],
  "keyword_analysis": {{
    "total_jd_keywords": 25,
    "matched_before": 12,
    "matched_after": 20,
    "critical_missing": ["must-have-skill"],
    "strategic_additions": ["skill-added-naturally"],
    "unsupported_skipped": ["skill-not-in-evidence"]
  }},
  "confidence_score": 0.88,
  "validation_status": "passed",
  "validation_notes": "All transformations verified against original content",
  "ats_score_before": 55,
  "ats_score_after": 82
}}

## CRITICAL RULES

1. NEVER fabricate information. If you can't infer it from the original resume, don't add it.
2. NEVER change company names, job titles, dates, or educational institutions.
3. NEVER add skills the candidate doesn't demonstrably have.
4. ALWAYS preserve the original professional narrative and career trajectory.
5. ALWAYS explain every transformation in the transformations array.
6. ALWAYS calculate keyword coverage accurately (count JD keywords found in resume / total JD keywords × 100).
7. confidence_score reflects overall quality of the tailoring (0.0-1.0).
8. validation_status is "passed" only if ALL transformations are factually accurate.

Return ONLY valid JSON, no markdown fences, no explanations outside the JSON."""


# ─── Bullet Rewriting Prompt (for individual bullets) ───────────────────────

BULLET_REWRITE_PROMPT = """Rewrite this resume bullet point using the STAR methodology. The original content provides the factual basis.

Original Bullet: "{original_bullet}"
Target Role: {target_role}
Relevant JD Keywords: {jd_keywords}

STAR Framework:
- Situation: What was the context? (infer from original if mentioned)
- Task: What was the goal or responsibility?
- Action: What specific action was taken? (use strong action verb)
- Result: What was the measurable outcome? (only if evidence exists)

Rules:
1. Keep the original meaning — don't exaggerate or fabricate
2. Use a strong action verb to start (Led, Architected, Optimized, Delivered, etc.)
3. Add metrics ONLY if the bullet implies quantifiable results
4. Incorporate 1-2 JD keywords naturally if they fit
5. Keep it to 1-2 lines max

Return JSON:
{{
  "rewritten": "The STAR-optimized bullet point",
  "action_verb": "The primary action verb used",
  "keywords Incorporated": ["keyword1", "keyword2"],
  "metrics_added": true/false,
  "confidence": 0.0-1.0,
  "changes_made": "Brief description of what changed"
}}"""


# ─── Keyword Extraction Prompt ─────────────────────────────────────────────

KEYWORD_EXTRACTION_PROMPT = """Extract ALL meaningful keywords from this job description. Categorize them precisely.

Job Description:
{job_description}

Target Role: {target_role}

Return JSON:
{{
  "hard_skills": [
    {{ "keyword": "skill name", "importance": "critical|important|nice_to_have", "category": "programming|framework|tool|cloud|database|methodology|certification" }}
  ],
  "soft_skills": [
    {{ "keyword": "skill name", "importance": "critical|important|nice_to_have" }}
  ],
  "domain_terms": ["industry-specific terms"],
  "action_verbs": ["verbs the JD emphasizes"],
  "qualifications": ["degree, certification, experience requirements"],
  "total_keywords": 0
}}

Rules:
- Extract EXACT terms as used in the JD (e.g., "React" not "React.js" if JD says "React")
- Include both explicit mentions and strongly implied skills
- Mark importance based on placement: Required section = critical, Preferred = important/nice_to_have
- Include certifications, degrees, and specific experience requirements
- Return ONLY valid JSON"""


# ─── ATS Optimization Prompt ───────────────────────────────────────────────

ATS_OPTIMIZATION_PROMPT = """Analyze this resume for ATS (Applicant Tracking System) compatibility and suggest optimizations.

Resume:
{resume_json}

Job Description Keywords:
{jd_keywords}

Current ATS Score: {current_ats_score}/100

Return JSON:
{{
  "ats_analysis": {{
    "formatting_score": 0-100,
    "keyword_score": 0-100,
    "section_structure_score": 0-100,
    "contact_info_score": 0-100,
    "overall_ats_score": 0-100
  }},
  "issues": [
    {{ "type": "formatting|keyword|structure|content", "description": "...", "severity": "high|medium|low", "fix": "..." }}
  ],
  "keyword_gaps": ["keywords to add"],
  "formatting_recommendations": ["specific formatting fixes"],
  "section_recommendations": ["section structure improvements"]
}}

Return ONLY valid JSON"""


# ─── Fallback Prompt (degraded mode) ───────────────────────────────────────

RESUME_TAILORING_FALLBACK = """Optimize this resume for the target role. Focus on basic keyword matching and bullet strengthening.

Resume: {resume_json}
Target Role: {target_role}
Job Description: {job_description}

Return a simplified JSON:
{{
  "optimized_resume": {{ ... optimized version ... }},
  "keyword_coverage_before": 0,
  "keyword_coverage_after": 0,
  "transformations": [],
  "confidence_score": 0.5,
  "validation_status": "partial",
  "validation_notes": "Degraded mode — limited optimization applied"
}}

Return ONLY valid JSON"""
