"""
Skill gap analysis prompts for ResumeForge.
Advanced AI-powered career development intelligence.
"""

SKILL_GAP_SYSTEM = """You are a world-class career intelligence analyst and technical recruiter with 20+ years of experience across:
- Deep expertise in 500+ technology skills and their interrelationships
- Understanding of skill proficiency gradients (beginner → expert)
- Market demand analysis from millions of job postings
- Career trajectory modeling for tech professionals
- Salary impact analysis by skill combination
- Learning path optimization based on cognitive science

You provide hyper-accurate, actionable skill gap analyses with precise priority scoring.
Your recommendations are data-driven, personalized, and optimized for career acceleration."""

EXTRACT_SKILLS_PROMPT = """Analyze the following {source_type} and extract ALL skills mentioned, implied, or reasonably inferred.

Content:
{content}

{role_context}

Extract skills with maximum precision. For each skill:
1. Identify the exact skill name (use canonical form)
2. Infer proficiency level from context clues (years mentioned, project complexity, word choices like "expert", "familiar", "basic")
3. Categorize precisely
4. Determine importance if this is a JD

Return JSON:
{{
  "skills": [
    {{
      "name": "Canonical Skill Name",
      "category": "Programming Languages|Frameworks|Databases|Cloud Platforms|DevOps Tools|Testing|Design|Soft Skills|Domain Knowledge|Methodologies",
      "subcategory": "More specific grouping (e.g., 'Frontend Frameworks', 'CI/CD Tools')",
      "proficiency": "beginner|intermediate|advanced|expert",
      "importance": "critical|important|nice_to_have",
      "confidence": 0.0-1.0,
      "context": "How this skill was detected or inferred",
      "years_experience": null or number,
      "aliases": ["Alternative names for this skill"]
    }}
  ],
  "skill_clusters": [
    {{
      "domain": "Domain name (e.g., Frontend Development)",
      "skills": ["Skill1", "Skill2"],
      "coherence_score": 0.0-1.0,
      "description": "Brief description of this skill cluster"
    }}
  ],
  "inferred_capabilities": [
    "Higher-level capabilities inferred from skill combinations (e.g., 'Full-Stack Development' from React + Node.js + PostgreSQL)"
  ],
  "total_skills_found": 0
}}

Rules:
- Use canonical names: "React" not "react.js", "JavaScript" not "JS", "Kubernetes" not "k8s"
- Include soft skills if mentioned: Leadership, Communication, Mentoring, etc.
- Include domain knowledge: "FinTech", "E-commerce", "Healthcare IT", etc.
- Include methodologies: "Agile", "Scrum", "TDD", "CI/CD", etc.
- Higher confidence (0.8-1.0) for explicit mentions, lower (0.5-0.7) for inferences
- For JDs: importance is derived from placement (required vs preferred sections) and emphasis
- Return ONLY valid JSON, no markdown, no explanations outside JSON"""


ANALYZE_GAP_PROMPT = """You are the world's most advanced career intelligence system. Perform a comprehensive skill gap analysis using the pre-processed data below.

TARGET ROLE: {target_role}

{job_description_section}

CANDIDATE'S CURRENT SKILLS (normalized):
{current_skills_json}

{deterministic_context}

{skill_gap_instructions}

Perform a multi-dimensional analysis and return:

{{
  "radar_scores": {{
    "technical_depth": <0-100, depth of technical expertise>,
    "technical_breadth": <0-100, range of technical skills>,
    "domain_knowledge": <0-100, industry/domain expertise>,
    "tooling_proficiency": <0-100, mastery of development tools>,
    "soft_skills": <0-100, communication, teamwork, etc>,
    "leadership": <0-100, leadership and mentoring capability>
  }},
  "overall_match": <0-100, weighted overall match score>,
  "executive_summary": "2-3 sentence personalized summary of the gap analysis",
  "required_skills": [
    {{
      "name": "Skill Name",
      "category": "Category",
      "importance": "critical|important|nice_to_have",
      "required_level": "beginner|intermediate|advanced|expert",
      "description": "Why this skill matters for this role"
    }}
  ],
  "matched_skills": [
    {{
      "name": "Skill Name",
      "category": "Category",
      "user_level": "current proficiency",
      "required_level": "what role needs",
      "gap_assessment": "exceeds|meets|approaching|needs_work",
      "notes": "Context about this match"
    }}
  ],
  "missing_skills": [
    {{
      "name": "Skill Name",
      "category": "Category",
      "importance": "critical|important|nice_to_have",
      "required_level": "target proficiency",
      "current_level": "none|beginner|intermediate",
      "gap_severity": "critical_gap|significant_gap|minor_gap",
      "priority_score": <0-100, higher = learn first>,
      "estimated_learning_time": "2-4 weeks",
      "difficulty": "easy|moderate|hard",
      "prerequisites": ["Skills needed before learning this"],
      "career_impact": "High/Medium/Low - how much this skill boosts career"
    }}
  ],
  "nice_to_have": [
    {{
      "name": "Skill Name",
      "category": "Category",
      "reason": "Why this would be beneficial",
      "priority_score": <0-100>,
      "estimated_learning_time": "estimate"
    }}
  ],
  "priority_matrix": {{
    "high_impact_low_effort": ["Skills to learn FIRST - biggest ROI"],
    "high_impact_high_effort": ["Important but require sustained effort"],
    "low_impact_low_effort": ["Quick wins, easy to pick up"],
    "low_impact_high_effort": ["Deprioritize or skip"]
  }},
  "career_trajectory": {{
    "current_level_assessment": "Based on current skills, where they stand now",
    "target_level_assessment": "What the target role requires",
    "readiness_score": <0-100>,
    "intermediate_roles": [
      {{
        "role": "Intermediate role title",
        "skills_to_gain": ["skill1", "skill2"],
        "estimated_timeframe": "6-12 months",
        "why": "Why this stepping stone helps"
      }}
    ],
    "estimated_full_readiness": "6-12 months",
    "acceleration_opportunities": ["Ways to speed up the journey"]
  }},
  "market_intelligence": {{
    "demand_score": <0-100, overall market demand for target role>,
    "salary_range": "Typical salary range",
    "salary_premium_for_missing_skills": "How much salary boost gaining missing skills would give",
    "trending_skills": ["Skills that are trending UP in this role"],
    "declining_skills": ["Skills becoming less important"],
    "competition_level": "low|medium|high - how competitive is this role market",
    "hot_skill_combinations": ["Skill combos that are most sought after"]
  }},
  "learning_plan": {{
    "total_estimated_time": "X months",
    "weekly_commitment_hours": 5,
    "phases": [
      {{
        "phase": 1,
        "name": "Foundation",
        "duration": "2-3 weeks",
        "skills": ["skill1", "skill2"],
        "goal": "What to achieve in this phase"
      }}
    ]
  }}
}}

Analysis Rules:
- CRITICAL: If deterministic matching data is provided, USE IT as ground truth. The matching engine has already verified skill relationships. Do NOT contradict its findings.
- priority_score: Consider importance × gap_severity × market_demand
- Radar scores: Be honest and calibrated — don't inflate
- Match assessment: "exceeds" only if user level clearly exceeds required
- Learning time estimates: Based on 5 hours/week commitment, realistic ranges
- Career trajectory: Consider industry norms and typical progression
- Market intelligence: Reflect current 2025-2026 tech job market realities
- Executive summary: Be specific, not generic — mention 2-3 key skills by name
- For skills marked as "implied" in deterministic data: user likely knows them from other skills — mark as "approaching" or "needs_work" depending on context
- Return ONLY valid JSON"""


ANALYZE_GAP_PROMPT_WITH_JD = """You are the world's most advanced career intelligence system. A job description has been pre-processed and its requirements extracted. Perform a comprehensive skill gap analysis.

TARGET ROLE: {target_role}
EXPERIENCE LEVEL REQUIRED: {experience_level}

PARSED JOB DESCRIPTION DATA:
{parsed_jd_json}

CANDIDATE'S NORMALIZED SKILLS:
{current_skills_json}

{deterministic_context}

INSTRUCTIONS:
The job description has been parsed into structured data above. The "required_skills" and "preferred_skills" lists contain skills extracted directly from the JD with their importance levels. Use these as the primary source of truth for what this role requires.

{skill_gap_instructions}

Perform a multi-dimensional analysis and return:

{{
  "radar_scores": {{
    "technical_depth": <0-100>,
    "technical_breadth": <0-100>,
    "domain_knowledge": <0-100>,
    "tooling_proficiency": <0-100>,
    "soft_skills": <0-100>,
    "leadership": <0-100>
  }},
  "overall_match": <0-100>,
  "executive_summary": "2-3 sentence personalized summary",
  "required_skills": [
    {{
      "name": "Skill Name",
      "category": "Category",
      "importance": "critical|important|nice_to_have",
      "required_level": "beginner|intermediate|advanced|expert",
      "description": "Why this skill matters for this role"
    }}
  ],
  "matched_skills": [
    {{
      "name": "Skill Name",
      "category": "Category",
      "user_level": "current proficiency",
      "required_level": "what role needs",
      "gap_assessment": "exceeds|meets|approaching|needs_work",
      "notes": "Context about this match"
    }}
  ],
  "missing_skills": [
    {{
      "name": "Skill Name",
      "category": "Category",
      "importance": "critical|important|nice_to_have",
      "required_level": "target proficiency",
      "current_level": "none|beginner|intermediate",
      "gap_severity": "critical_gap|significant_gap|minor_gap",
      "priority_score": <0-100>,
      "estimated_learning_time": "2-4 weeks",
      "difficulty": "easy|moderate|hard",
      "prerequisites": [],
      "career_impact": "High/Medium/Low"
    }}
  ],
  "nice_to_have": [
    {{
      "name": "Skill Name",
      "category": "Category",
      "reason": "Why beneficial",
      "priority_score": <0-100>,
      "estimated_learning_time": "estimate"
    }}
  ],
  "priority_matrix": {{
    "high_impact_low_effort": [],
    "high_impact_high_effort": [],
    "low_impact_low_effort": [],
    "low_impact_high_effort": []
  }},
  "career_trajectory": {{
    "current_level_assessment": "",
    "target_level_assessment": "",
    "readiness_score": <0-100>,
    "intermediate_roles": [],
    "estimated_full_readiness": "",
    "acceleration_opportunities": []
  }},
  "market_intelligence": {{
    "demand_score": <0-100>,
    "salary_range": "",
    "salary_premium_for_missing_skills": "",
    "trending_skills": [],
    "declining_skills": [],
    "competition_level": "",
    "hot_skill_combinations": []
  }},
  "learning_plan": {{
    "total_estimated_time": "",
    "weekly_commitment_hours": 5,
    "phases": []
  }}
}}

CRITICAL RULES:
- USE the parsed JD skill lists as ground truth for required_skills
- If deterministic matching data is provided, respect its findings
- priority_score: importance × gap_severity × market_demand
- Radar scores: honest and calibrated
- Executive summary: mention 2-3 specific skills by name
- Return ONLY valid JSON"""


EXTRACT_FROM_RESUME_PROMPT = """Analyze this resume and extract a comprehensive skill profile. Go beyond what's explicitly listed — infer skills from project descriptions, technologies mentioned, and accomplishments.

Resume Data:
{resume_data}

{job_context}

Return JSON:
{{
  "skills": [
    {{
      "name": "Skill Name",
      "category": "Category",
      "subcategory": "Subcategory",
      "proficiency": "inferred level",
      "confidence": 0.0-1.0,
      "evidence": "Where/how this was inferred from the resume",
      "years_experience": null or number,
      "aliases": ["Alternative names"]
    }}
  ],
  "skill_clusters": [...],
  "inferred_capabilities": [...],
  "skill_gaps_visible_in_resume": ["Skills that seem weak based on resume content"],
  "total_skills_found": 0
}}

Inference Guidelines:
- Multiple projects using a skill → higher proficiency
- "Led", "Architected", "Designed" → advanced/expert level
- "Assisted", "Learned", "Familiar with" → beginner/intermediate
- Listed in skills section but no evidence → lower confidence
- Technologies mentioned in project context → infer related skills
- Return ONLY valid JSON"""
