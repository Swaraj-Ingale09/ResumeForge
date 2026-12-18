"""
ATS Detection and Compatibility Analyzer for ResumeForge.

Detects which Applicant Tracking System a company uses based on
job description patterns and analyzes resume compatibility with
that specific ATS.
"""

import re
from typing import Optional


ATS_DATABASE = {
    "workday": {
        "name": "Workday",
        "url_patterns": [r"myworkdayjobs\.com", r"workday\.com", r"wday\.com"],
        "jd_patterns": [
            r"apply\s+on\s+workday",
            r"workday\s+account",
            r"my\s+workday",
            r"workday\s+career",
            r"workday\s+application",
        ],
        "format_rules": {
            "max_pages": 2,
            "preferred_sections": ["summary", "experience", "education", "skills", "certifications"],
            "bullet_style": "simple",
            "date_format": "MM/YYYY",
            "supports_tables": False,
            "supports_columns": False,
            "supports_headers": True,
            "supports_graphics": False,
            "file_types": ["pdf", "docx", "txt"],
            "encoding": "utf-8",
            "max_file_size_mb": 5,
        },
        "tips": [
            "Use standard section headers (Experience, Education, Skills)",
            "Avoid tables, columns, and text boxes",
            "Use simple bullet points (- or *)",
            "Save as PDF or DOCX only",
            "Include all dates in MM/YYYY format",
            "Use standard fonts (Arial, Calibri, Times New Roman)",
        ],
    },
    "greenhouse": {
        "name": "Greenhouse",
        "url_patterns": [r"greenhouse\.io", r"boards\.greenhouse\.io"],
        "jd_patterns": [
            r"powered\s+by\s+greenhouse",
            r"greenhouse\s+job",
            r"apply\s+via\s+greenhouse",
            r"greenhouse\.io/apply",
        ],
        "format_rules": {
            "max_pages": 2,
            "preferred_sections": ["summary", "experience", "education", "skills", "projects"],
            "bullet_style": "dash",
            "date_format": "Month YYYY",
            "supports_tables": False,
            "supports_columns": False,
            "supports_headers": True,
            "supports_graphics": False,
            "file_types": ["pdf", "docx"],
            "encoding": "utf-8",
            "max_file_size_mb": 5,
        },
        "tips": [
            "Greenhouse parses PDFs well — prefer PDF format",
            "Use consistent date formatting throughout",
            "Include the full job title and company name",
            "Add quantified achievements in bullet points",
            "List skills as comma-separated values",
        ],
    },
    "lever": {
        "name": "Lever",
        "url_patterns": [r"lever\.co", r"jobs\.lever\.co"],
        "jd_patterns": [
            r"applied?\s+via\s+lever",
            r"lever\.co/",
            r"lever\s+career",
            r"lever\s+application",
            r"lever\s+job",
        ],
        "format_rules": {
            "max_pages": 2,
            "preferred_sections": ["summary", "experience", "education", "skills"],
            "bullet_style": "dash",
            "date_format": "MMM YYYY",
            "supports_tables": False,
            "supports_columns": False,
            "supports_headers": True,
            "supports_graphics": False,
            "file_types": ["pdf", "docx", "rtf", "txt"],
            "encoding": "utf-8",
            "max_file_size_mb": 5,
        },
        "tips": [
            "Lever supports PDF and DOCX equally well",
            "Use clean formatting without complex layouts",
            "Include links to your portfolio or GitHub",
            "Write a strong cover letter — Lever makes it easy to include one",
            "Keep to 2 pages maximum",
        ],
    },
    "taleo": {
        "name": "Taleo (Oracle)",
        "url_patterns": [r"taleo\.net", r"oracle\.com/taleo", r"oracle\.com/hcm"],
        "jd_patterns": [
            r"oracle\s+taleo",
            r"taleo\s+application",
            r"oracle\s+recruiting",
            r"powered\s+by\s+oracle",
            r"oracle\s+cloud\s+hcm",
        ],
        "format_rules": {
            "max_pages": 2,
            "preferred_sections": ["summary", "experience", "education", "skills", "certifications"],
            "bullet_style": "simple",
            "date_format": "MM/YYYY",
            "supports_tables": False,
            "supports_columns": False,
            "supports_headers": True,
            "supports_graphics": False,
            "file_types": ["docx", "pdf", "rtf"],
            "encoding": "utf-8",
            "max_file_size_mb": 5,
        },
        "tips": [
            "Taleo often struggles with PDF — prefer DOCX format",
            "Copy-paste your resume text into the application if upload fails",
            "Use standard section headers exactly as listed",
            "Avoid special characters and fancy formatting",
            "Fill out ALL required fields in the online form",
            "Include job-specific keywords from the description",
        ],
    },
    "icims": {
        "name": "iCIMS",
        "url_patterns": [r"icims\.com", r"jobboards\.icims\.com"],
        "jd_patterns": [
            r"icims\s+career",
            r"powered\s+by\s+icims",
            r"icims\s+application",
            r"icims\s+job",
            r"icims\.com",
        ],
        "format_rules": {
            "max_pages": 2,
            "preferred_sections": ["summary", "experience", "education", "skills"],
            "bullet_style": "dash",
            "date_format": "MM/YYYY",
            "supports_tables": False,
            "supports_columns": False,
            "supports_headers": True,
            "supports_graphics": False,
            "file_types": ["pdf", "docx", "txt"],
            "encoding": "utf-8",
            "max_file_size_mb": 5,
        },
        "tips": [
            "iCIMS performs best with simple, text-based resumes",
            "Avoid graphics, tables, and multi-column layouts",
            "Use standard fonts and 10-12pt font size",
            "Include a comprehensive skills section",
            "Use keywords from the job description naturally",
        ],
    },
    "smartrecruiters": {
        "name": "SmartRecruiters",
        "url_patterns": [r"smartrecruiters\.com", r"careers\.smartrecruiters\.com"],
        "jd_patterns": [
            r"smartrecruiters\s+career",
            r"powered\s+by\s+smartrecruiters",
            r"smartrecruiters\s+application",
            r"smartrecruiters\s+job",
            r"apply\s+on\s+smartrecruiters",
        ],
        "format_rules": {
            "max_pages": 2,
            "preferred_sections": ["summary", "experience", "education", "skills", "certifications"],
            "bullet_style": "dash",
            "date_format": "MMM YYYY",
            "supports_tables": False,
            "supports_columns": False,
            "supports_headers": True,
            "supports_graphics": False,
            "file_types": ["pdf", "docx"],
            "encoding": "utf-8",
            "max_file_size_mb": 10,
        },
        "tips": [
            "SmartRecruiters has good PDF parsing — use PDF format",
            "Include your LinkedIn profile link",
            "Add a cover letter when available",
            "Use consistent formatting throughout",
            "Highlight relevant certifications prominently",
        ],
    },
    "bamboohr": {
        "name": "BambooHR",
        "url_patterns": [r"bamboohr\.com", r"bamboo\.hr"],
        "jd_patterns": [
            r"bamboohr\s+career",
            r"powered\s+by\s+bamboohr",
            r"bamboohr\s+application",
            r"bamboohr\s+job",
            r"bamboo\s+hr",
            r"apply\s+on\s+bamboohr",
        ],
        "format_rules": {
            "max_pages": 2,
            "preferred_sections": ["summary", "experience", "education", "skills"],
            "bullet_style": "simple",
            "date_format": "MM/YYYY",
            "supports_tables": False,
            "supports_columns": False,
            "supports_headers": True,
            "supports_graphics": False,
            "file_types": ["pdf", "docx"],
            "encoding": "utf-8",
            "max_file_size_mb": 5,
        },
        "tips": [
            "BambooHR is used by smaller companies — focus on culture fit",
            "Keep formatting simple and clean",
            "Use keywords from the job description",
            "Include volunteer work and extracurriculars",
            "Add a professional summary at the top",
        ],
    },
    "jobvite": {
        "name": "Jobvite",
        "url_patterns": [r"jobvite\.com", r"recruiting\.jobvite\.com"],
        "jd_patterns": [
            r"jobvite\s+career",
            r"powered\s+by\s+jobvite",
            r"jobvite\s+application",
            r"jobvite\s+job",
            r"apply\s+via\s+jobvite",
        ],
        "format_rules": {
            "max_pages": 2,
            "preferred_sections": ["summary", "experience", "education", "skills", "projects"],
            "bullet_style": "dash",
            "date_format": "MM/YYYY",
            "supports_tables": False,
            "supports_columns": False,
            "supports_headers": True,
            "supports_graphics": False,
            "file_types": ["pdf", "docx", "txt"],
            "encoding": "utf-8",
            "max_file_size_mb": 5,
        },
        "tips": [
            "Jobvite works best with standard PDF or DOCX",
            "Include social media links if relevant",
            "Use clear, descriptive job titles",
            "List technical skills prominently",
            "Quantify achievements wherever possible",
        ],
    },
}


class ATSDetector:
    """Detects ATS type and analyzes resume compatibility."""

    def detect_ats(self, job_description: str) -> dict:
        """
        Detect which ATS a company likely uses based on job description patterns.

        Returns:
            dict with detected_ats (name, key, confidence), all candidates, and tips
        """
        if not job_description:
            return {
                "detected": False,
                "ats_name": None,
                "ats_key": None,
                "confidence": 0,
                "candidates": [],
                "tips": [],
            }

        jd_lower = job_description.lower()
        candidates = []

        for ats_key, ats_data in ATS_DATABASE.items():
            score = 0
            matched_patterns = []

            # Check URL patterns
            for pattern in ats_data["url_patterns"]:
                matches = re.findall(pattern, jd_lower)
                if matches:
                    score += 30
                    matched_patterns.append(matches[0])

            # Check JD text patterns
            for pattern in ats_data["jd_patterns"]:
                matches = re.findall(pattern, jd_lower)
                if matches:
                    score += 20
                    matched_patterns.append(matches[0])

            if score > 0:
                candidates.append({
                    "ats_key": ats_key,
                    "ats_name": ats_data["name"],
                    "confidence": min(score, 100),
                    "matched_patterns": matched_patterns,
                    "format_rules": ats_data["format_rules"],
                    "tips": ats_data["tips"],
                })

        # Sort by confidence
        candidates.sort(key=lambda x: x["confidence"], reverse=True)

        if candidates and candidates[0]["confidence"] >= 20:
            best = candidates[0]
            return {
                "detected": True,
                "ats_name": best["ats_name"],
                "ats_key": best["ats_key"],
                "confidence": best["confidence"],
                "candidates": candidates,
                "tips": best["tips"],
                "format_rules": best["format_rules"],
            }

        return {
            "detected": False,
            "ats_name": None,
            "ats_key": None,
            "confidence": 0,
            "candidates": candidates,
            "tips": [
                "No specific ATS detected — use a clean, standard resume format",
                "Use PDF or DOCX format",
                "Avoid tables, columns, and graphics",
                "Use standard section headers",
                "Include keywords from the job description",
            ],
        }

    def analyze_compatibility(
        self, resume_text: str, job_description: str, ats_info: Optional[dict] = None
    ) -> dict:
        """
        Analyze how well a resume passes through an ATS.

        Args:
            resume_text: The plain text content of the resume
            job_description: The job description text
            ats_info: Optional pre-detected ATS info from detect_ats()

        Returns:
            dict with overall_score, keyword_match, format_score, section_score,
            missing_keywords, found_keywords, suggestions, ats_specific_tips
        """
        if not ats_info:
            ats_info = self.detect_ats(job_description)

        ats_key = ats_info.get("ats_key")
        ats_data = ATS_DATABASE.get(ats_key) if ats_key else None

        # --- Keyword analysis ---
        jd_keywords = self._extract_keywords(job_description)
        resume_lower = resume_text.lower()

        found_keywords = []
        missing_keywords = []

        for keyword in jd_keywords:
            keyword_lower = keyword.lower().strip()
            if keyword_lower in resume_lower:
                found_keywords.append(keyword)
            else:
                missing_keywords.append(keyword)

        total_keywords = len(jd_keywords) if jd_keywords else 1
        keyword_match = round((len(found_keywords) / total_keywords) * 100) if total_keywords else 50

        # --- Format score ---
        format_score = self._score_format(resume_text, ats_data)

        # --- Section score ---
        section_score = self._score_sections(resume_text, ats_data)

        # --- Overall score ---
        overall_score = round(
            keyword_match * 0.45
            + format_score * 0.25
            + section_score * 0.30
        )

        # --- Generate suggestions ---
        suggestions = self._generate_suggestions(
            resume_text, job_description, found_keywords, missing_keywords,
            format_score, section_score, ats_data
        )

        ats_specific_tips = ats_data.get("tips", []) if ats_data else [
            "Use a clean, standard resume format",
            "Avoid complex formatting that may confuse ATS systems",
        ]

        return {
            "overall_score": min(max(overall_score, 0), 100),
            "keyword_match": min(max(keyword_match, 0), 100),
            "format_score": min(max(format_score, 0), 100),
            "section_score": min(max(section_score, 0), 100),
            "found_keywords": found_keywords[:30],
            "missing_keywords": missing_keywords[:30],
            "total_keywords": total_keywords,
            "keyword_density": round(len(found_keywords) / max(total_keywords, 1) * 100, 1),
            "suggestions": suggestions,
            "ats_detected": ats_info.get("detected", False),
            "ats_name": ats_info.get("ats_name"),
            "ats_key": ats_info.get("ats_key"),
            "ats_specific_tips": ats_specific_tips,
        }

    # ─── Private helpers ─────────────────────────────────────────────────

    def _extract_keywords(self, text: str) -> list[str]:
        """Extract meaningful keywords from job description."""
        if not text:
            return []

        stop_words = {
            "the", "a", "an", "and", "or", "but", "in", "on", "at", "to", "for",
            "of", "with", "by", "from", "is", "are", "was", "were", "be", "been",
            "being", "have", "has", "had", "do", "does", "did", "will", "would",
            "could", "should", "may", "might", "shall", "can", "this", "that",
            "these", "those", "it", "its", "we", "our", "you", "your", "they",
            "their", "he", "she", "his", "her", "not", "no", "nor", "if", "then",
            "than", "too", "very", "just", "about", "above", "after", "again",
            "all", "also", "any", "as", "because", "before", "between", "both",
            "each", "few", "more", "most", "other", "over", "own", "same",
            "so", "some", "such", "through", "under", "until", "while",
            "what", "which", "who", "whom", "where", "when", "how",
            "i", "me", "my", "mine", "us", "them", "myself", "yourself",
        }

        words = re.findall(r"[a-zA-Z0-9#+/.]+(?:\s+[a-zA-Z0-9#+/.]+)*", text)
        cleaned = []
        for w in words:
            w_stripped = w.strip()
            if len(w_stripped) > 2 and w_stripped.lower() not in stop_words:
                cleaned.append(w_stripped)

        # Deduplicate while preserving order
        seen = set()
        unique = []
        for w in cleaned:
            w_lower = w.lower()
            if w_lower not in seen:
                seen.add(w_lower)
                unique.append(w)

        return unique[:60]

    def _score_format(self, resume_text: str, ats_data: Optional[dict]) -> int:
        """Score resume formatting compatibility."""
        score = 100

        # Check for problematic characters
        weird_chars = re.findall(r"[^\x00-\x7F]", resume_text)
        if len(weird_chars) > 5:
            score -= min(30, len(weird_chars) * 3)

        # Check for tables/columns indicators (pipe characters in sequence)
        pipe_lines = re.findall(r"\|.*\|.*\|", resume_text)
        if len(pipe_lines) > 2:
            score -= 20

        # Check for excessive graphics symbols
        symbols = re.findall(r"[■●◆▲►★✦♦♠♣♥]", resume_text)
        if len(symbols) > 3:
            score -= 15

        # Check for consistent date format
        date_formats = {
            "mm_yyyy": len(re.findall(r"\d{1,2}/\d{4}", resume_text)),
            "month_yyyy": len(re.findall(
                r"(?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)\w*\s+\d{4}",
                resume_text, re.IGNORECASE,
            )),
            "yyyy": len(re.findall(r"\b(19|20)\d{2}\b", resume_text)),
        }
        active_formats = sum(1 for v in date_formats.values() if v > 0)
        if active_formats > 2:
            score -= 10

        # Check word count
        word_count = len(resume_text.split())
        if word_count < 100:
            score -= 20
        elif word_count > 1200:
            score -= 10

        # Check for standard section headers
        standard_headers = [
            "experience", "education", "skills", "summary", "objective",
            "projects", "certifications", "achievements", "awards",
        ]
        resume_lower = resume_text.lower()
        found_headers = sum(1 for h in standard_headers if h in resume_lower)
        if found_headers < 3:
            score -= 15

        # ATS-specific format check
        if ats_data:
            rules = ats_data.get("format_rules", {})
            if not rules.get("supports_tables", True):
                if len(pipe_lines) > 0:
                    score -= 20
            if not rules.get("supports_graphics", True):
                if len(symbols) > 0:
                    score -= 15

        return max(0, min(100, score))

    def _score_sections(self, resume_text: str, ats_data: Optional[dict]) -> int:
        """Score section structure and completeness."""
        score = 0
        resume_lower = resume_text.lower()

        preferred = ["experience", "education", "skills", "summary"]
        if ats_data:
            preferred = ats_data.get("format_rules", {}).get(
                "preferred_sections", preferred
            )

        for section in preferred:
            if section in resume_lower:
                score += 25

        # Bonus for quantified achievements
        metrics = re.findall(
            r"\b\d+[%$]|\$\d+|\d+\+?\s*(?:years?|months?|people|users?|customers?|team)\b",
            resume_text, re.IGNORECASE,
        )
        if len(metrics) >= 3:
            score += 10
        if len(metrics) >= 6:
            score += 5

        # Bonus for bullet points
        bullets = re.findall(r"^\s*[-•*▪▸→]\s+", resume_text, re.MULTILINE)
        if len(bullets) >= 3:
            score += 5
        if len(bullets) >= 6:
            score += 5

        return max(0, min(100, score))

    def _generate_suggestions(
        self,
        resume_text: str,
        job_description: str,
        found_keywords: list[str],
        missing_keywords: list[str],
        format_score: int,
        section_score: int,
        ats_data: Optional[dict],
    ) -> list[dict]:
        """Generate actionable suggestions to improve ATS pass rate."""
        suggestions = []

        # Keyword suggestions
        if missing_keywords:
            top_missing = missing_keywords[:10]
            suggestions.append({
                "type": "keywords",
                "priority": "high",
                "title": "Add missing keywords",
                "description": f"Your resume is missing {len(missing_keywords)} keywords from the job description.",
                "keywords_to_add": top_missing,
                "estimated_impact": f"+{min(len(missing_keywords) * 3, 20)}% compatibility",
            })

        # Format suggestions
        if format_score < 70:
            weird_chars = re.findall(r"[^\x00-\x7F]", resume_text)
            pipe_lines = re.findall(r"\|.*\|.*\|", resume_text)
            issues = []
            if weird_chars:
                issues.append("non-standard characters")
            if pipe_lines:
                issues.append("table formatting")
            suggestions.append({
                "type": "format",
                "priority": "high",
                "title": "Fix formatting issues",
                "description": f"Detected {', '.join(issues) if issues else 'formatting issues'} that may confuse ATS parsers.",
                "estimated_impact": f"+{max(0, 80 - format_score)}% format compatibility",
            })

        # Section suggestions
        if section_score < 60:
            resume_lower = resume_text.lower()
            missing_sections = []
            for section in ["experience", "education", "skills"]:
                if section not in resume_lower:
                    missing_sections.append(section.title())
            if missing_sections:
                suggestions.append({
                    "type": "sections",
                    "priority": "high",
                    "title": "Add missing sections",
                    "description": f"Your resume is missing: {', '.join(missing_sections)}.",
                    "estimated_impact": f"+{max(0, 70 - section_score)}% section score",
                })

        # Metric suggestions
        metrics = re.findall(
            r"\b\d+[%$]|\$\d+|\d+\+?\s*(?:years?|months?|people|users?|customers?|team)\b",
            resume_text, re.IGNORECASE,
        )
        if len(metrics) < 3:
            suggestions.append({
                "type": "metrics",
                "priority": "medium",
                "title": "Add quantified achievements",
                "description": f"Only {len(metrics)} metrics found. Aim for at least 5 quantified achievements.",
                "estimated_impact": "+10% impact score",
            })

        # ATS-specific suggestions
        if ats_data:
            ats_key = ats_data.get("ats_key")
            tips = ats_data.get("tips", [])
            if tips:
                suggestions.append({
                    "type": "ats_specific",
                    "priority": "medium",
                    "title": f"{ats_data.get('ats_name', 'ATS')}-specific optimization",
                    "description": tips[0] if tips else "",
                    "tips": tips[:5],
                    "estimated_impact": "+15% ATS compatibility",
                })

        # Length suggestions
        word_count = len(resume_text.split())
        if word_count < 200:
            suggestions.append({
                "type": "length",
                "priority": "medium",
                "title": "Resume is too short",
                "description": f"Only {word_count} words detected. Aim for 400-800 words for optimal ATS parsing.",
                "estimated_impact": "+10% completeness score",
            })
        elif word_count > 1000:
            suggestions.append({
                "type": "length",
                "priority": "low",
                "title": "Consider shortening resume",
                "description": f"{word_count} words detected. Keep it concise (400-800 words ideal).",
                "estimated_impact": "+5% readability score",
            })

        return suggestions
