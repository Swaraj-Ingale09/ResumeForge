"""
Data migration to populate 15 professional resume templates.
"""

from django.db import migrations


TEMPLATES = [
    {
        "name": "Classic Professional",
        "slug": "classic-professional",
        "description": "Traditional single-column layout with serif fonts and conservative styling. Perfect for law, finance, and corporate roles.",
        "category": "professional",
        "is_premium": False,
        "layout_config": {
            "columns": 1,
            "section_order": ["header", "summary", "experience", "education", "skills"],
            "spacing": "standard",
            "font_family": "'Georgia', 'Times New Roman', serif",
            "font_size": "11pt",
            "margins": {"top": "0.5in", "bottom": "0.5in", "left": "0.75in", "right": "0.75in"},
        },
        "color_scheme": {
            "primary": "#1a1a2e",
            "secondary": "#16213e",
            "accent": "#0f3460",
            "text": "#2d2d2d",
            "background": "#ffffff",
        },
        "css_styles": """.resume-classic { font-family: Georgia, 'Times New Roman', serif; color: #2d2d2d; line-height: 1.5; }
.resume-classic .header { text-align: center; border-bottom: 2px solid #1a1a2e; padding-bottom: 12px; margin-bottom: 16px; }
.resume-classic .name { font-size: 22pt; color: #1a1a2e; font-weight: bold; letter-spacing: 1px; }
.resume-classic .contact { font-size: 9pt; color: #555; margin-top: 6px; }
.resume-classic .section-title { font-size: 11pt; color: #1a1a2e; text-transform: uppercase; border-bottom: 1px solid #ccc; padding-bottom: 4px; margin-top: 16px; margin-bottom: 8px; letter-spacing: 1px; font-weight: bold; }
.resume-classic .entry { margin-bottom: 10px; }
.resume-classic .entry-header { display: flex; justify-content: space-between; font-weight: bold; }
.resume-classic .company { font-style: italic; color: #555; }""",
        "preview_html": '<div class="resume-classic"><div class="header"><div class="name">Jane Smith</div><div class="contact">jane@email.com | (555) 123-4567 | New York, NY</div></div><div class="section"><div class="section-title">Professional Summary</div><p>Experienced project manager with 8+ years leading cross-functional teams.</p></div><div class="section"><div class="section-title">Experience</div><div class="entry"><div class="entry-header"><span>Senior Project Manager</span><span>2020 - Present</span></div><div class="company">Acme Corp</div><ul><li>Led $2M product launch exceeding targets by 15%</li></ul></div></div></div>',
    },
    {
        "name": "Modern Minimal",
        "slug": "modern-minimal",
        "description": "Clean two-column layout with sans-serif fonts and generous whitespace. Ideal for tech and startup roles.",
        "category": "modern",
        "is_premium": False,
        "layout_config": {
            "columns": 2,
            "sidebar_width": "35%",
            "section_order": ["header", "skills", "experience", "education", "projects"],
            "spacing": "relaxed",
            "font_family": "'Inter', 'Helvetica Neue', sans-serif",
            "font_size": "10pt",
            "margins": {"top": "0.4in", "bottom": "0.4in", "left": "0.5in", "right": "0.5in"},
        },
        "color_scheme": {
            "primary": "#2563eb",
            "secondary": "#1e40af",
            "accent": "#3b82f6",
            "text": "#374151",
            "background": "#ffffff",
        },
        "css_styles": """.resume-modern { font-family: 'Helvetica Neue', Arial, sans-serif; display: flex; gap: 24px; color: #374151; line-height: 1.5; }
.resume-modern .sidebar { width: 35%; background: #f8fafc; padding: 20px; border-radius: 8px; }
.resume-modern .main { flex: 1; padding: 20px 0; }
.resume-modern .name { font-size: 20pt; color: #2563eb; font-weight: 700; }
.resume-modern .contact-item { font-size: 9pt; color: #6b7280; margin-top: 4px; }
.resume-modern .section-title { font-size: 10pt; color: #2563eb; text-transform: uppercase; font-weight: 600; margin-top: 16px; margin-bottom: 8px; letter-spacing: 0.5px; }
.resume-modern .skill-tag { display: inline-block; background: #eff6ff; color: #2563eb; padding: 3px 10px; border-radius: 12px; font-size: 8.5pt; margin: 2px; }
.resume-modern .entry { margin-bottom: 12px; }
.resume-modern .entry-title { font-weight: 600; font-size: 10.5pt; }
.resume-modern .entry-sub { color: #6b7280; font-size: 9pt; }""",
        "preview_html": '<div class="resume-modern"><div class="sidebar"><div class="name">Alex Chen</div><div class="contact-item">alex@email.com</div><div class="contact-item">San Francisco, CA</div><div class="section-title">Skills</div><div><span class="skill-tag">React</span><span class="skill-tag">TypeScript</span><span class="skill-tag">Node.js</span></div></div><div class="main"><div class="section-title">Experience</div><div class="entry"><div class="entry-title">Frontend Engineer</div><div class="entry-sub">TechCo | 2021 - Present</div></div></div></div>',
    },
    {
        "name": "Executive Elite",
        "slug": "executive-elite",
        "description": "Sophisticated layout with a dark header and elegant typography. Designed for C-suite and senior leadership roles.",
        "category": "executive",
        "is_premium": True,
        "layout_config": {
            "columns": 1,
            "section_order": ["header", "executive_summary", "experience", "board_positions", "education", "certifications"],
            "spacing": "elegant",
            "font_family": "'Garamond', 'Palatino', serif",
            "font_size": "11pt",
            "margins": {"top": "0", "bottom": "0.5in", "left": "0.75in", "right": "0.75in"},
        },
        "color_scheme": {
            "primary": "#0c1222",
            "secondary": "#1b2838",
            "accent": "#c9a96e",
            "text": "#2d2d2d",
            "background": "#ffffff",
        },
        "css_styles": """.resume-executive { font-family: Garamond, 'Palatino Linotype', serif; color: #2d2d2d; }
.resume-executive .header { background: #0c1222; color: #ffffff; padding: 30px 40px; margin: -0.5in -0.75in 20px -0.75in; }
.resume-executive .name { font-size: 26pt; color: #c9a96e; font-weight: 400; letter-spacing: 2px; }
.resume-executive .title { font-size: 12pt; color: #d1d5db; margin-top: 4px; letter-spacing: 1px; }
.resume-executive .contact-bar { display: flex; gap: 20px; margin-top: 10px; font-size: 9pt; color: #9ca3af; }
.resume-executive .section-title { font-size: 11pt; color: #0c1222; text-transform: uppercase; letter-spacing: 2px; border-bottom: 1px solid #c9a96e; padding-bottom: 4px; margin-top: 20px; margin-bottom: 10px; }
.resume-executive .entry { margin-bottom: 14px; }
.resume-executive .entry-header { display: flex; justify-content: space-between; }
.resume-executive .achievement { margin-left: 16px; margin-top: 4px; }""",
        "preview_html": '<div class="resume-executive"><div class="header"><div class="name">Robert Wellington III</div><div class="title">Chief Operating Officer</div><div class="contact-bar"><span>robert@executive.com</span><span>(555) 900-1234</span><span>Chicago, IL</span></div></div><div class="section"><div class="section-title">Executive Summary</div><p>Seasoned executive with 20+ years driving operational excellence across Fortune 500 companies.</p></div></div>',
    },
    {
        "name": "Creative Bold",
        "slug": "creative-bold",
        "description": "Colorful accents with a unique layout that showcases personality. Great for marketing, design, and creative roles.",
        "category": "creative",
        "is_premium": False,
        "layout_config": {
            "columns": 2,
            "sidebar_width": "30%",
            "section_order": ["header", "portfolio", "experience", "skills", "education"],
            "spacing": "creative",
            "font_family": "'Poppins', 'Montserrat', sans-serif",
            "font_size": "10pt",
            "margins": {"top": "0", "bottom": "0.4in", "left": "0", "right": "0"},
        },
        "color_scheme": {
            "primary": "#ff6b35",
            "secondary": "#004e89",
            "accent": "#ffc300",
            "text": "#1a1a2e",
            "background": "#ffffff",
        },
        "css_styles": """.resume-creative { font-family: 'Poppins', sans-serif; display: flex; color: #1a1a2e; }
.resume-creative .sidebar { width: 30%; background: linear-gradient(135deg, #ff6b35, #004e89); color: #fff; padding: 30px 20px; }
.resume-creative .main { flex: 1; padding: 30px 24px; }
.resume-creative .name { font-size: 22pt; font-weight: 700; color: #fff; }
.resume-creative .tagline { font-size: 9pt; color: #ffc300; margin-top: 4px; text-transform: uppercase; letter-spacing: 1px; }
.resume-creative .section-title { font-size: 11pt; font-weight: 700; color: #ff6b35; margin-top: 18px; margin-bottom: 8px; position: relative; padding-left: 12px; }
.resume-creative .section-title::before { content: ''; position: absolute; left: 0; top: 2px; width: 4px; height: 16px; background: #ff6b35; border-radius: 2px; }
.resume-creative .skill-pill { display: inline-block; background: #fff3e0; color: #ff6b35; padding: 4px 12px; border-radius: 20px; font-size: 8.5pt; margin: 3px; font-weight: 500; }
.resume-creative .entry { margin-bottom: 14px; border-left: 3px solid #ffc300; padding-left: 12px; }""",
        "preview_html": '<div class="resume-creative"><div class="sidebar"><div class="name">Mia Torres</div><div class="tagline">Creative Director</div><div class="contact">mia@creative.design</div><div class="section-title">Skills</div><div><span class="skill-pill">Branding</span><span class="skill-pill">UI/UX</span></div></div><div class="main"><div class="section-title">Experience</div><div class="entry"><strong>Creative Director</strong> at Studio X</div></div></div>',
    },
    {
        "name": "Tech Innovator",
        "slug": "tech-innovator",
        "description": "Skills-focused layout with GitHub-style design and dark theme option. Built for software engineers and tech professionals.",
        "category": "technical",
        "is_premium": False,
        "layout_config": {
            "columns": 1,
            "section_order": ["header", "technical_skills", "experience", "projects", "education", "contributions"],
            "spacing": "compact",
            "font_family": "'JetBrains Mono', 'Fira Code', monospace",
            "font_size": "10pt",
            "margins": {"top": "0.4in", "bottom": "0.4in", "left": "0.6in", "right": "0.6in"},
        },
        "color_scheme": {
            "primary": "#0d1117",
            "secondary": "#161b22",
            "accent": "#58a6ff",
            "text": "#c9d1d9",
            "background": "#0d1117",
        },
        "css_styles": """.resume-tech { font-family: 'JetBrains Mono', 'Fira Code', monospace; background: #0d1117; color: #c9d1d9; padding: 24px; line-height: 1.6; }
.resume-tech .name { font-size: 20pt; color: #58a6ff; font-weight: 700; }
.resume-tech .contact { font-size: 9pt; color: #8b949e; margin-top: 6px; }
.resume-tech .section-title { font-size: 10pt; color: #58a6ff; text-transform: uppercase; border-bottom: 1px solid #30363d; padding-bottom: 4px; margin-top: 18px; margin-bottom: 8px; }
.resume-tech .tech-tag { display: inline-block; background: #161b22; border: 1px solid #30363d; color: #58a6ff; padding: 2px 8px; border-radius: 4px; font-size: 8.5pt; margin: 2px; }
.resume-tech .entry { margin-bottom: 12px; }
.resume-tech .entry-title { color: #f0f6fc; font-weight: 600; }
.resume-tech .entry-meta { color: #8b949e; font-size: 9pt; }
.resume-tech .gh-link { color: #58a6ff; text-decoration: none; font-size: 9pt; }""",
        "preview_html": '<div class="resume-tech"><div class="name">Sam Developer</div><div class="contact">github.com/samdev | sam@dev.io | Remote</div><div class="section-title">Technical Skills</div><div><span class="tech-tag">Python</span><span class="tech-tag">Go</span><span class="tech-tag">React</span><span class="tech-tag">AWS</span></div><div class="section-title">Experience</div><div class="entry"><div class="entry-title">Senior Engineer</div><div class="entry-meta">BigTech Inc | 2021 - Present</div></div></div>',
    },
    {
        "name": "Academic Scholar",
        "slug": "academic-scholar",
        "description": "Education-focused layout with prominent sections for publications, research, and academic achievements.",
        "category": "academic",
        "is_premium": False,
        "layout_config": {
            "columns": 1,
            "section_order": ["header", "education", "research_interests", "publications", "teaching", "awards", "skills"],
            "spacing": "academic",
            "font_family": "'Computer Modern', 'Latin Modern Roman', serif",
            "font_size": "11pt",
            "margins": {"top": "0.6in", "bottom": "0.6in", "left": "1in", "right": "1in"},
        },
        "color_scheme": {
            "primary": "#333333",
            "secondary": "#555555",
            "accent": "#8b0000",
            "text": "#333333",
            "background": "#ffffff",
        },
        "css_styles": """.resume-academic { font-family: 'Computer Modern Serif', Georgia, serif; color: #333; line-height: 1.6; }
.resume-academic .name { font-size: 20pt; font-weight: bold; text-align: center; }
.resume-academic .affiliation { text-align: center; font-size: 10pt; color: #555; margin-top: 4px; }
.resume-academic .contact { text-align: center; font-size: 9pt; color: #555; margin-top: 6px; }
.resume-academic .section-title { font-size: 11pt; font-weight: bold; color: #8b0000; text-transform: uppercase; border-bottom: 2px solid #8b0000; padding-bottom: 3px; margin-top: 18px; margin-bottom: 8px; letter-spacing: 1px; }
.resume-academic .entry { margin-bottom: 10px; }
.resume-academic .pub-entry { font-size: 9.5pt; margin-bottom: 6px; text-indent: -24px; padding-left: 24px; }
.resume-academic .journal { font-style: italic; }""",
        "preview_html": '<div class="resume-academic"><div class="name">Dr. Elena Rodriguez</div><div class="affiliation">Associate Professor of Computer Science, MIT</div><div class="contact">elena@mit.edu | (617) 555-0199</div><div class="section"><div class="section-title">Education</div><div class="entry"><strong>Ph.D. in Computer Science</strong> - Stanford University, 2015</div></div><div class="section"><div class="section-title">Publications</div><div class="pub-entry">Rodriguez, E. (2023). "Deep Learning Approaches." <span class="journal">Nature Computing</span>.</div></div></div>',
    },
    {
        "name": "Startup Founder",
        "slug": "startup-founder",
        "description": "Metrics-driven layout that highlights impact, growth, and achievements. Perfect for entrepreneurs and startup leaders.",
        "category": "professional",
        "is_premium": False,
        "layout_config": {
            "columns": 1,
            "section_order": ["header", "impact_summary", "ventures", "experience", "skills", "education"],
            "spacing": "impact",
            "font_family": "'Inter', 'Helvetica Neue', sans-serif",
            "font_size": "10pt",
            "margins": {"top": "0.4in", "bottom": "0.4in", "left": "0.6in", "right": "0.6in"},
        },
        "color_scheme": {
            "primary": "#6d28d9",
            "secondary": "#4c1d95",
            "accent": "#a78bfa",
            "text": "#1f2937",
            "background": "#ffffff",
        },
        "css_styles": """.resume-startup { font-family: 'Inter', sans-serif; color: #1f2937; line-height: 1.5; }
.resume-startup .name { font-size: 22pt; font-weight: 800; color: #6d28d9; }
.resume-startup .contact { font-size: 9pt; color: #6b7280; margin-top: 6px; }
.resume-startup .impact-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px; margin: 16px 0; }
.resume-startup .impact-card { background: #f5f3ff; border-radius: 8px; padding: 12px; text-align: center; }
.resume-startup .impact-number { font-size: 18pt; font-weight: 800; color: #6d28d9; }
.resume-startup .impact-label { font-size: 8pt; color: #6b7280; text-transform: uppercase; }
.resume-startup .section-title { font-size: 10pt; font-weight: 700; color: #6d28d9; text-transform: uppercase; margin-top: 18px; margin-bottom: 8px; letter-spacing: 0.5px; }
.resume-startup .venture { margin-bottom: 14px; padding: 10px; border-left: 3px solid #a78bfa; }
.resume-startup .venture-name { font-weight: 700; font-size: 10.5pt; }
.resume-startup .venture-metric { color: #6d28d9; font-weight: 600; }""",
        "preview_html": '<div class="resume-startup"><div class="name">Jordan Park</div><div class="contact">jordan@startup.io | linkedin.com/in/jordan | SF, CA</div><div class="impact-grid"><div class="impact-card"><div class="impact-number">$4.2M</div><div class="impact-label">Revenue Generated</div></div><div class="impact-card"><div class="impact-number">3x</div><div class="impact-label">YoY Growth</div></div><div class="impact-card"><div class="impact-number">12</div><div class="impact-label">Team Members</div></div></div><div class="section-title">Ventures</div><div class="venture"><div class="venture-name">TechFlow AI <span class="venture-metric">| $2M ARR</span></div></div></div>',
    },
    {
        "name": "Design Portfolio",
        "slug": "design-portfolio",
        "description": "Visual hierarchy with creative spacing and accent colors. Showcases design skills through the resume itself.",
        "category": "creative",
        "is_premium": True,
        "layout_config": {
            "columns": 2,
            "sidebar_width": "40%",
            "section_order": ["header", "about", "portfolio_highlights", "experience", "tools", "education"],
            "spacing": "creative",
            "font_family": "'DM Sans', 'Nunito', sans-serif",
            "font_size": "10pt",
            "margins": {"top": "0", "bottom": "0", "left": "0", "right": "0"},
        },
        "color_scheme": {
            "primary": "#e11d48",
            "secondary": "#be123c",
            "accent": "#fb7185",
            "text": "#1c1917",
            "background": "#ffffff",
        },
        "css_styles": """.resume-design { font-family: 'DM Sans', sans-serif; display: flex; color: #1c1917; }
.resume-design .sidebar { width: 40%; background: #fdf2f8; padding: 30px; }
.resume-design .main { flex: 1; padding: 30px 24px; }
.resume-design .name { font-size: 24pt; font-weight: 800; color: #e11d48; line-height: 1.1; }
.resume-design .role { font-size: 10pt; color: #9ca3af; margin-top: 4px; text-transform: uppercase; letter-spacing: 2px; }
.resume-design .about-text { font-size: 9.5pt; color: #57534e; margin-top: 12px; line-height: 1.6; }
.resume-design .section-title { font-size: 10pt; font-weight: 700; color: #e11d48; margin-top: 18px; margin-bottom: 8px; }
.resume-design .tool-badge { display: inline-flex; align-items: center; gap: 4px; background: #fff; border: 1px solid #fecdd3; color: #e11d48; padding: 4px 10px; border-radius: 6px; font-size: 8.5pt; margin: 3px; }
.resume-design .portfolio-item { background: #fff; border-radius: 8px; padding: 10px; margin-bottom: 8px; border: 1px solid #fecdd3; }
.resume-design .entry { margin-bottom: 12px; }""",
        "preview_html": '<div class="resume-design"><div class="sidebar"><div class="name">Luna<br/>Beaumont</div><div class="role">UI/UX Designer</div><div class="about-text">Crafting intuitive digital experiences with a passion for clean aesthetics.</div><div class="section-title">Tools</div><div><span class="tool-badge">Figma</span><span class="tool-badge">Photoshop</span></div></div><div class="main"><div class="section-title">Experience</div><div class="entry"><strong>Lead Designer</strong> at CreativeCo</div></div></div>',
    },
    {
        "name": "Financial Conservative",
        "slug": "financial-conservative",
        "description": "Clean lines, professional layout designed to build trust. Ideal for banking, accounting, and financial services.",
        "category": "professional",
        "is_premium": False,
        "layout_config": {
            "columns": 1,
            "section_order": ["header", "summary", "experience", "credentials", "education", "skills"],
            "spacing": "formal",
            "font_family": "'Cambria', 'Georgia', serif",
            "font_size": "10.5pt",
            "margins": {"top": "0.5in", "bottom": "0.5in", "left": "0.8in", "right": "0.8in"},
        },
        "color_scheme": {
            "primary": "#1e3a5f",
            "secondary": "#2c5282",
            "accent": "#3182ce",
            "text": "#2d3748",
            "background": "#ffffff",
        },
        "css_styles": """.resume-finance { font-family: Cambria, Georgia, serif; color: #2d3748; line-height: 1.5; }
.resume-finance .name { font-size: 20pt; color: #1e3a5f; font-weight: bold; }
.resume-finance .contact { font-size: 9pt; color: #718096; margin-top: 6px; }
.resume-finance .divider { height: 2px; background: #1e3a5f; margin: 12px 0; }
.resume-finance .section-title { font-size: 10.5pt; color: #1e3a5f; font-weight: bold; margin-top: 16px; margin-bottom: 6px; }
.resume-finance .entry { margin-bottom: 10px; }
.resume-finance .entry-header { display: flex; justify-content: space-between; }
.resume-finance .credential { display: inline-block; background: #ebf8ff; color: #1e3a5f; padding: 2px 8px; border-radius: 3px; font-size: 8.5pt; margin: 2px; }""",
        "preview_html": '<div class="resume-finance"><div class="name">William Chen, CFA</div><div class="contact">w.chen@finance.com | (212) 555-0100 | New York, NY</div><div class="divider"></div><div class="section"><div class="section-title">Professional Summary</div><p>Senior financial analyst with 12 years experience in portfolio management and risk assessment.</p></div><div class="section"><div class="section-title">Credentials</div><div><span class="credential">CFA Charter</span><span class="credential">FRM</span></div></div></div>',
    },
    {
        "name": "Healthcare Professional",
        "slug": "healthcare-professional",
        "description": "Certifications-forward layout with clean organization. Designed for physicians, nurses, and healthcare administrators.",
        "category": "professional",
        "is_premium": False,
        "layout_config": {
            "columns": 2,
            "sidebar_width": "32%",
            "section_order": ["header", "licenses_certifications", "experience", "education", "specializations", "skills"],
            "spacing": "clinical",
            "font_family": "'Open Sans', 'Lato', sans-serif",
            "font_size": "10pt",
            "margins": {"top": "0.4in", "bottom": "0.4in", "left": "0.5in", "right": "0.5in"},
        },
        "color_scheme": {
            "primary": "#0e7c6b",
            "secondary": "#0d9488",
            "accent": "#2dd4bf",
            "text": "#1e293b",
            "background": "#ffffff",
        },
        "css_styles": """.resume-healthcare { font-family: 'Open Sans', sans-serif; display: flex; color: #1e293b; line-height: 1.5; }
.resume-healthcare .sidebar { width: 32%; background: #f0fdfa; padding: 20px; border-right: 3px solid #0e7c6b; }
.resume-healthcare .main { flex: 1; padding: 20px; }
.resume-healthcare .name { font-size: 18pt; color: #0e7c6b; font-weight: 700; }
.resume-healthcare .credentials-list { margin-top: 10px; }
.resume-healthcare .credential-item { background: #fff; border: 1px solid #ccfbf1; border-radius: 6px; padding: 8px; margin-bottom: 6px; }
.resume-healthcare .credential-name { font-weight: 600; font-size: 9pt; color: #0e7c6b; }
.resume-healthcare .credential-detail { font-size: 8pt; color: #6b7280; }
.resume-healthcare .section-title { font-size: 10pt; font-weight: 700; color: #0e7c6b; text-transform: uppercase; margin-top: 16px; margin-bottom: 8px; }
.resume-healthcare .entry { margin-bottom: 12px; }""",
        "preview_html": '<div class="resume-healthcare"><div class="sidebar"><div class="name">Dr. Sarah Kim</div><div class="credentials-list"><div class="credential-item"><div class="credential-name">Board Certified</div><div class="credential-detail">Internal Medicine</div></div><div class="credential-item"><div class="credential-name">DEA License</div><div class="credential-detail">Active - 2025</div></div></div></div><div class="main"><div class="section-title">Experience</div><div class="entry"><strong>Attending Physician</strong> at City Hospital</div></div></div>',
    },
    {
        "name": "Marketing Maven",
        "slug": "marketing-maven",
        "description": "Bold colors with prominent metrics highlights and energetic design. Perfect for marketing and brand professionals.",
        "category": "creative",
        "is_premium": False,
        "layout_config": {
            "columns": 1,
            "section_order": ["header", "metrics_banner", "experience", "campaigns", "skills", "education"],
            "spacing": "energetic",
            "font_family": "'Montserrat', 'Raleway', sans-serif",
            "font_size": "10pt",
            "margins": {"top": "0", "bottom": "0.4in", "left": "0.6in", "right": "0.6in"},
        },
        "color_scheme": {
            "primary": "#ea580c",
            "secondary": "#c2410c",
            "accent": "#f97316",
            "text": "#1c1917",
            "background": "#ffffff",
        },
        "css_styles": """.resume-marketing { font-family: 'Montserrat', sans-serif; color: #1c1917; line-height: 1.5; }
.resume-marketing .header { background: linear-gradient(135deg, #ea580c, #c2410c); color: #fff; padding: 24px 30px; margin: 0 -0.6in; }
.resume-marketing .name { font-size: 24pt; font-weight: 800; }
.resume-marketing .title { font-size: 10pt; color: #fed7aa; text-transform: uppercase; letter-spacing: 2px; }
.resume-marketing .metrics-bar { display: grid; grid-template-columns: repeat(4, 1fr); gap: 12px; margin: 20px 0; }
.resume-marketing .metric { text-align: center; padding: 12px; border: 2px solid #ea580c; border-radius: 10px; }
.resume-marketing .metric-value { font-size: 16pt; font-weight: 800; color: #ea580c; }
.resume-marketing .metric-label { font-size: 8pt; color: #6b7280; text-transform: uppercase; }
.resume-marketing .section-title { font-size: 11pt; font-weight: 700; color: #ea580c; margin-top: 18px; margin-bottom: 8px; }
.resume-marketing .campaign-tag { display: inline-block; background: #fff7ed; color: #ea580c; padding: 3px 10px; border-radius: 4px; font-size: 8.5pt; margin: 2px; font-weight: 500; }""",
        "preview_html": '<div class="resume-marketing"><div class="header"><div class="name">Priya Sharma</div><div class="title">Marketing Director</div></div><div class="metrics-bar"><div class="metric"><div class="metric-value">240%</div><div class="metric-label">ROI Increase</div></div><div class="metric"><div class="metric-value">$1.2M</div><div class="metric-label">Revenue Driven</div></div></div><div class="section-title">Experience</div><div><strong>Marketing Director</strong> at BrandCo</div></div>',
    },
    {
        "name": "Engineering Precision",
        "slug": "engineering-precision",
        "description": "Highly structured layout with prominent technical skills and project details. Built for engineering professionals.",
        "category": "technical",
        "is_premium": False,
        "layout_config": {
            "columns": 1,
            "section_order": ["header", "technical_summary", "experience", "projects", "certifications", "education"],
            "spacing": "precise",
            "font_family": "'IBM Plex Sans', 'Roboto', sans-serif",
            "font_size": "10pt",
            "margins": {"top": "0.4in", "bottom": "0.4in", "left": "0.6in", "right": "0.6in"},
        },
        "color_scheme": {
            "primary": "#115e59",
            "secondary": "#0f766e",
            "accent": "#14b8a6",
            "text": "#1e293b",
            "background": "#ffffff",
        },
        "css_styles": """.resume-engineering { font-family: 'IBM Plex Sans', sans-serif; color: #1e293b; line-height: 1.5; }
.resume-engineering .name { font-size: 20pt; color: #115e59; font-weight: 700; }
.resume-engineering .contact { font-size: 9pt; color: #64748b; margin-top: 6px; }
.resume-engineering .tech-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; margin: 12px 0; }
.resume-engineering .tech-item { background: #f0fdfa; border: 1px solid #99f6e4; border-radius: 4px; padding: 8px; text-align: center; }
.resume-engineering .tech-category { font-size: 8pt; color: #6b7280; text-transform: uppercase; }
.resume-engineering .tech-list { font-size: 9pt; color: #115e59; font-weight: 600; }
.resume-engineering .section-title { font-size: 10pt; font-weight: 700; color: #115e59; border-bottom: 2px solid #14b8a6; padding-bottom: 4px; margin-top: 16px; margin-bottom: 8px; }
.resume-engineering .entry { margin-bottom: 12px; }
.resume-engineering .project-box { background: #f8fafc; border-left: 3px solid #14b8a6; padding: 8px 12px; margin-bottom: 8px; }""",
        "preview_html": '<div class="resume-engineering"><div class="name">Marcus Johnson</div><div class="contact">marcus@eng.com | (415) 555-0200 | Austin, TX</div><div class="tech-grid"><div class="tech-item"><div class="tech-category">Languages</div><div class="tech-list">C++, Python, Rust</div></div><div class="tech-item"><div class="tech-category">Systems</div><div class="tech-list">Linux, Docker, K8s</div></div></div><div class="section-title">Experience</div><div class="entry"><strong>Staff Engineer</strong> at InfraCo</div></div>',
    },
    {
        "name": "Fresh Graduate",
        "slug": "fresh-graduate",
        "description": "Education-first layout emphasizing projects, internships, and academic achievements. Designed for new graduates.",
        "category": "minimal",
        "is_premium": False,
        "layout_config": {
            "columns": 1,
            "section_order": ["header", "education", "internships", "projects", "skills", "activities"],
            "spacing": "fresh",
            "font_family": "'Nunito', 'Quicksand', sans-serif",
            "font_size": "10pt",
            "margins": {"top": "0.4in", "bottom": "0.4in", "left": "0.6in", "right": "0.6in"},
        },
        "color_scheme": {
            "primary": "#4338ca",
            "secondary": "#4f46e5",
            "accent": "#818cf8",
            "text": "#1e293b",
            "background": "#ffffff",
        },
        "css_styles": """.resume-graduate { font-family: 'Nunito', sans-serif; color: #1e293b; line-height: 1.5; }
.resume-graduate .name { font-size: 20pt; color: #4338ca; font-weight: 800; }
.resume-graduate .contact { font-size: 9pt; color: #6b7280; margin-top: 6px; }
.resume-graduate .section-title { font-size: 10pt; font-weight: 700; color: #4338ca; margin-top: 16px; margin-bottom: 8px; display: flex; align-items: center; gap: 8px; }
.resume-graduate .section-title::after { content: ''; flex: 1; height: 1px; background: #e0e7ff; }
.resume-graduate .edu-highlight { background: #eef2ff; border-radius: 8px; padding: 12px; margin-bottom: 10px; }
.resume-graduate .degree { font-weight: 700; color: #4338ca; }
.resume-graduate .gpa { font-size: 9pt; color: #6b7280; }
.resume-graduate .project-card { background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; padding: 10px; margin-bottom: 8px; }
.resume-graduate .project-name { font-weight: 600; }
.resume-graduate .tech-used { font-size: 8.5pt; color: #4338ca; margin-top: 4px; }
.resume-graduate .skill-chip { display: inline-block; background: #eef2ff; color: #4338ca; padding: 3px 10px; border-radius: 12px; font-size: 8.5pt; margin: 2px; }""",
        "preview_html": '<div class="resume-graduate"><div class="name">Aisha Patel</div><div class="contact">aisha@university.edu | (555) 300-4000 | Boston, MA</div><div class="section-title">Education</div><div class="edu-highlight"><div class="degree">B.S. Computer Science - GPA: 3.8/4.0</div><div class="gpa">Boston University | Expected May 2026</div></div><div class="section-title">Projects</div><div class="project-card"><div class="project-name">E-Commerce Platform</div><div class="tech-used">React, Node.js, PostgreSQL</div></div></div>',
    },
    {
        "name": "Career Changer",
        "slug": "career-changer",
        "description": "Skills-based layout that highlights transferable skills and relevant experience. Perfect for professionals pivoting careers.",
        "category": "minimal",
        "is_premium": False,
        "layout_config": {
            "columns": 2,
            "sidebar_width": "38%",
            "section_order": ["header", "transferable_skills", "summary", "relevant_experience", "full_experience", "education"],
            "spacing": "strategic",
            "font_family": "'Source Sans 3', 'Noto Sans', sans-serif",
            "font_size": "10pt",
            "margins": {"top": "0.4in", "bottom": "0.4in", "left": "0.5in", "right": "0.5in"},
        },
        "color_scheme": {
            "primary": "#7c3aed",
            "secondary": "#6d28d9",
            "accent": "#a78bfa",
            "text": "#1f2937",
            "background": "#ffffff",
        },
        "css_styles": """.resume-changer { font-family: 'Source Sans 3', sans-serif; display: flex; color: #1f2937; line-height: 1.5; }
.resume-changer .sidebar { width: 38%; background: #faf5ff; padding: 20px; }
.resume-changer .main { flex: 1; padding: 20px; }
.resume-changer .name { font-size: 18pt; color: #7c3aed; font-weight: 700; }
.resume-changer .section-title { font-size: 10pt; font-weight: 700; color: #7c3aed; text-transform: uppercase; margin-top: 16px; margin-bottom: 8px; }
.resume-changer .skill-bar { margin-bottom: 8px; }
.resume-changer .skill-name { font-size: 9pt; font-weight: 600; }
.resume-changer .skill-track { height: 6px; background: #e9d5ff; border-radius: 3px; margin-top: 2px; }
.resume-changer .skill-fill { height: 100%; background: #7c3aed; border-radius: 3px; }
.resume-changer .entry { margin-bottom: 12px; }
.resume-changer .relevance-tag { display: inline-block; background: #ede9fe; color: #7c3aed; padding: 2px 8px; border-radius: 10px; font-size: 7.5pt; margin-left: 6px; font-weight: 500; }
.resume-changer .old-role { opacity: 0.7; }""",
        "preview_html": '<div class="resume-changer"><div class="sidebar"><div class="name">Taylor Swift</div><div class="section-title">Transferable Skills</div><div class="skill-bar"><div class="skill-name">Project Management</div><div class="skill-track"><div class="skill-fill" style="width:90%"></div></div></div><div class="skill-bar"><div class="skill-name">Data Analysis</div><div class="skill-track"><div class="skill-fill" style="width:75%"></div></div></div></div><div class="main"><div class="section-title">Summary</div><p>Marketing leader transitioning to data science with strong analytical foundations.</p></div></div>',
    },
    {
        "name": "International Modern",
        "slug": "international-modern",
        "description": "Clean, ATS-friendly universal design that works across cultures and industries. Fully accessible and print-optimized.",
        "category": "modern",
        "is_premium": False,
        "layout_config": {
            "columns": 1,
            "section_order": ["header", "summary", "experience", "education", "skills", "languages"],
            "spacing": "universal",
            "font_family": "'Inter', 'Segoe UI', 'Roboto', sans-serif",
            "font_size": "10.5pt",
            "margins": {"top": "0.5in", "bottom": "0.5in", "left": "0.75in", "right": "0.75in"},
        },
        "color_scheme": {
            "primary": "#1e293b",
            "secondary": "#334155",
            "accent": "#64748b",
            "text": "#1e293b",
            "background": "#ffffff",
        },
        "css_styles": """.resume-intl { font-family: 'Inter', 'Segoe UI', sans-serif; color: #1e293b; line-height: 1.6; }
.resume-intl .name { font-size: 22pt; font-weight: 700; color: #1e293b; }
.resume-intl .contact-row { display: flex; gap: 16px; font-size: 9pt; color: #64748b; margin-top: 6px; flex-wrap: wrap; }
.resume-intl .section-title { font-size: 10.5pt; font-weight: 700; color: #1e293b; border-bottom: 2px solid #e2e8f0; padding-bottom: 4px; margin-top: 20px; margin-bottom: 10px; }
.resume-intl .entry { margin-bottom: 12px; }
.resume-intl .entry-header { display: flex; justify-content: space-between; align-items: baseline; }
.resume-intl .entry-title { font-weight: 600; }
.resume-intl .entry-date { color: #64748b; font-size: 9pt; }
.resume-intl .skill-group { display: flex; flex-wrap: wrap; gap: 6px; }
.resume-intl .skill-item { background: #f1f5f9; color: #334155; padding: 4px 12px; border-radius: 6px; font-size: 9pt; }
.resume-intl .lang-item { display: flex; justify-content: space-between; padding: 4px 0; border-bottom: 1px solid #f1f5f9; }""",
        "preview_html": '<div class="resume-intl"><div class="name">Chen Wei</div><div class="contact-row"><span>chen.wei@email.com</span><span>+86 138-0000-0000</span><span>Shanghai, China</span></div><div class="section-title">Professional Summary</div><p>International business professional with experience across APAC and EMEA markets.</p><div class="section-title">Languages</div><div class="lang-item"><span>Mandarin Chinese</span><span>Native</span></div><div class="lang-item"><span>English</span><span>Fluent</span></div></div>',
    },
]


def populate_templates(apps, schema_editor):
    ResumeTemplate = apps.get_model("templates", "ResumeTemplate")
    for tpl in TEMPLATES:
        ResumeTemplate.objects.update_or_create(
            slug=tpl["slug"],
            defaults=tpl,
        )


def reverse_populate(apps, schema_editor):
    ResumeTemplate = apps.get_model("templates", "ResumeTemplate")
    slugs = [t["slug"] for t in TEMPLATES]
    ResumeTemplate.objects.filter(slug__in=slugs).delete()


class Migration(migrations.Migration):

    dependencies = [
        ("templates", "0001_initial"),
    ]

    operations = [
        migrations.RunPython(populate_templates, reverse_populate),
    ]
